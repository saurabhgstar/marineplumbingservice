import Link from "next/link";
import Stage from "@/components/three/Stage";
import { Below, Ld, Offers, PageHead, RequestBlock } from "@/components/blocks";
import { crumbsLd, graph, meta } from "@/lib/seo";
import { getPage, getServices } from "@/lib/store";

export const generateMetadata = async () => { const p = await getPage("services"); return meta({ path: "/services/", title: p?.title ?? "Services", description: p?.intro, seo: p?.seo }); };
export default async function Services() {
  const [p, services] = await Promise.all([getPage("services"), getServices()]);
  const crumbs: [string, string][] = [["Home", "/"], ["Services", "/services/"]];
  return (
    <>
      <PageHead title={p?.title ?? "Services"} intro={p?.intro} crumbs={crumbs} />
      <div className="wrap sec"><ul className="rows">{services.map((s) => (
        <li key={s.id}><Link href={`/${s.slug}/`}>
          <Stage kind={s.scene} enabled={false} label="" />
          <div><h2>{s.title}</h2><p>{s.summary}</p></div>
          {s.price && <p className="row-price">{s.price}</p>}
        </Link></li>))}</ul></div>
      <div className="wrap sec"><Offers /></div>
      <Below of="services" />
      <RequestBlock />
      <Ld data={graph(crumbsLd(crumbs))} />
    </>
  );
}
