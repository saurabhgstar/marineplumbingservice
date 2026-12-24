import Link from "next/link";
import { notFound } from "next/navigation";
import Editor from "@/components/admin/Editor";
import { requireUser } from "@/lib/auth";
import { collection, FIXED_PAGES } from "@/lib/schema";
import { get, getSeo, list } from "@/lib/store";
import { siteUrl } from "@/lib/util";
export default async function Edit({ params, searchParams }: { params: Promise<{ collection: string; id: string }>; searchParams: Promise<{ under?: string }> }) {
  await requireUser();
  const p = await params; const c = collection(p.collection); if (!c) notFound();
  const id = p.id === "new" ? null : p.id;
  const d = id ? ((await get(c.name, id)) as any) : { ...Object.fromEntries(c.fields.filter((f) => f.default !== undefined).map((f) => [f.name, f.default])), ...(c.name === "posts" ? { date: new Date().toISOString().slice(0, 10) } : {}) };
  if (!d) notFound();
  if (!id && c.name === "pages") d.parent = (await searchParams).under ?? "";
  const cats = c.name === "posts" ? [...new Set((await list<any>("posts")).map((x) => x.category).filter(Boolean))] : [];
  const mains = c.name === "pages" ? (await list<any>("pages")).filter((x) => !x.parent && x.id !== id).map((x): [string, string] => [x.slug, x.menuLabel || x.title]) : [];
  const fixed = c.name === "pages" && FIXED_PAGES.includes(d.slug);
  return <><div className="top"><h1>{id ? d[c.title] || "Untitled" : `New ${c.one}`}</h1><Link className="b" href={c.name === "pages" ? "/admin/pages/" : `/admin/c/${c.name}/`}>All {c.label.toLowerCase()}</Link></div>
    <Editor key={id ?? "new"} kind="doc" name={c.name} id={id} one={c.one} sections={[{ title: "", fields: c.fields.filter((f) => !(fixed && f.name === "parent")).map((f) => f.name === "parent" ? { ...f, options: [...f.options!, ...mains] } : f.name === "category" && c.name === "posts" ? { ...f, suggest: cats } : f) }]} initial={d} seo={c.seo} suffix={(await getSeo()).titleSuffix} site={siteUrl()} prefix={c.name === "areas" ? "/service-areas/" : "/"} titleField={c.title} view={id ? c.path?.(d) : undefined} lockSlug={fixed} canDelete={!fixed} /></>;
}
