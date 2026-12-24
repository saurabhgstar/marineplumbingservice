import Link from "next/link";
import { notFound } from "next/navigation";
import Editor from "@/components/admin/Editor";
import { requireUser } from "@/lib/auth";
import { collection, FIXED_PAGES } from "@/lib/schema";
import { get, getSeo } from "@/lib/store";
import { siteUrl } from "@/lib/util";
export default async function Edit({ params }: { params: Promise<{ collection: string; id: string }> }) {
  await requireUser();
  const p = await params; const c = collection(p.collection); if (!c) notFound();
  const id = p.id === "new" ? null : p.id;
  const d = id ? ((await get(c.name, id)) as any) : { ...Object.fromEntries(c.fields.filter((f) => f.default !== undefined).map((f) => [f.name, f.default])), ...(c.name === "posts" ? { date: new Date().toISOString().slice(0, 10) } : {}) };
  if (!d) notFound();
  const fixed = c.name === "pages" && FIXED_PAGES.includes(d.slug);
  return <><div className="top"><h1>{id ? d[c.title] || "Untitled" : `New ${c.one}`}</h1><Link className="b" href={`/admin/c/${c.name}/`}>All {c.label.toLowerCase()}</Link></div>
    <Editor key={id ?? "new"} kind="doc" name={c.name} id={id} one={c.one} sections={[{ title: "", fields: c.fields }]} initial={d} seo={c.seo} suffix={(await getSeo()).titleSuffix} site={siteUrl()} prefix={c.name === "areas" ? "/service-areas/" : "/"} titleField={c.title} view={id ? c.path?.(d) : undefined} lockSlug={fixed} canDelete={!fixed} /></>;
}
