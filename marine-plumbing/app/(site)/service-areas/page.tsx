import Link from "next/link";
import Md from "@/components/Md";
import { Below, Ld, PageHead, RequestBlock } from "@/components/blocks";
import { crumbsLd, graph, meta } from "@/lib/seo";
import { getAreas, getPage } from "@/lib/store";

export const generateMetadata = async () => { const p = await getPage("service-areas"); return meta({ path: "/service-areas/", title: p?.title ?? "Where we work", description: p?.intro, seo: p?.seo }); };
export default async function Areas() {
  const [p, areas] = await Promise.all([getPage("service-areas"), getAreas()]);
  const crumbs: [string, string][] = [["Home", "/"], [p?.title ?? "Where we work", "/service-areas/"]];
  return (
    <>
      <PageHead title={p?.title ?? "Where we work"} intro={p?.intro} crumbs={crumbs} />
      <section className="sec"><div className="wrap"><Md>{p?.body}</Md><ul className="below">{areas.map((a) => <li key={a.id}><Link href={`/service-areas/${a.slug}/`}>{a.name}</Link><p>{a.intro}</p>{!!a.places?.length && <p>{a.places.join(", ")}</p>}</li>)}</ul></div></section>
      <Below of="service-areas" />
      <RequestBlock /><Ld data={graph(crumbsLd(crumbs))} />
    </>
  );
}
