import { notFound } from "next/navigation";
import Editor from "@/components/admin/Editor";
import { requireUser } from "@/lib/auth";
import { single } from "@/lib/schema";
import { getSeo, list } from "@/lib/store";
import { siteUrl } from "@/lib/util";
export default async function SinglePage({ params }: { params: Promise<{ single: string }> }) {
  const s = single((await params).single); if (!s) notFound();
  await requireUser(s.name === "home" ? undefined : "admin");
  const d = (await list<any>(s.name))[0] ?? {};
  return <><div className="top"><div><h1>{s.label}</h1><p>{s.about}</p></div></div><Editor key={s.name} kind="single" name={s.name} id={s.name} sections={s.sections} initial={d} seo={s.seo} suffix={(await getSeo()).titleSuffix} site={siteUrl()} titleField="heroTitle" view={s.name === "home" ? "/" : undefined} /></>;
}
