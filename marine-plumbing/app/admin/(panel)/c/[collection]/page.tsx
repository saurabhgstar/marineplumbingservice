import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import DocList from "@/components/admin/DocList";
import { requireUser } from "@/lib/auth";
import { collection } from "@/lib/schema";
import { list } from "@/lib/store";
export default async function CollectionPage({ params }: { params: Promise<{ collection: string }> }) {
  await requireUser();
  const c = collection((await params).collection); if (!c) notFound();
  if (c.name === "pages") redirect("/admin/pages/");
  let docs = await list<any>(c.name);
  if (c.name === "posts") docs = [...docs].sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
  const rows = docs.map((d) => ({ id: d.id, title: d[c.title], sub: c.path ? c.path(d) : d.category || d.group || d.role || d.source || d.place || "", image: c.image ? d[c.image] ?? "" : undefined, hidden: d.published === false }));
  return <><div className="top"><div><h1>{c.label}</h1><p>{c.about}</p></div><Link className="b main" href={`/admin/c/${c.name}/new/`}>Add {c.one}</Link></div>{rows.length ? <DocList key={rows.map((r) => r.id + r.title + r.hidden).join()} name={c.name} rows={rows} sortable={c.sortable} /> : <section className="card"><p>Nothing here yet. Add your first {c.one}.</p></section>}</>;
}
