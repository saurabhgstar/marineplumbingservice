import Link from "next/link";
import { Below, Ld, PageHead, RequestBlock } from "@/components/blocks";
import { crumbsLd, graph, meta } from "@/lib/seo";
import { getPage, getResources } from "@/lib/store";

export const generateMetadata = async () => { const p = await getPage("resources"); return meta({ path: "/resources/", title: p?.title ?? "Resources", description: p?.intro, seo: p?.seo }); };
export default async function Resources() {
  const [p, all] = await Promise.all([getPage("resources"), getResources()]);
  const crumbs: [string, string][] = [["Home", "/"], ["Resources", "/resources/"]];
  const groups = [...new Set(all.map((r) => r.group))];
  return (
    <>
      <PageHead title={p?.title ?? "Resources"} intro={p?.intro} crumbs={crumbs} />
      <section className="sec"><div className="wrap res">{groups.map((g) => <div key={g}><h2 data-in="wipe">{g}</h2><ul>{all.filter((r) => r.group === g).map((r) => <li key={r.id}>{r.url.startsWith("/") && !r.url.startsWith("/media") ? <Link href={r.url}>{r.title}</Link> : <a href={r.url} target="_blank" rel="noopener">{r.title}</a>}{r.note && <p>{r.note}</p>}</li>)}</ul></div>)}</div></section>
      <Below of="resources" />
      <RequestBlock /><Ld data={graph(crumbsLd(crumbs))} />
    </>
  );
}
