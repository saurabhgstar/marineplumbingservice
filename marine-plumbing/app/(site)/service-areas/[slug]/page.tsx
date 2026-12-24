import Link from "next/link";
import { notFound } from "next/navigation";
import Md from "@/components/Md";
import { Faqs, Ld, PageHead, RequestBlock, Reviews } from "@/components/blocks";
import { crumbsLd, faqLd, graph, meta } from "@/lib/seo";
import { getLabels, getAreas, getServices } from "@/lib/store";

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P) {
  const { slug } = await params; const a = (await getAreas()).find((x) => x.slug === slug);
  return a ? meta({ path: `/service-areas/${slug}/`, title: `Plumber in ${a.name}, GA`, description: a.intro, seo: a.seo }) : {};
}
export default async function AreaPage({ params }: P) {
  const { slug } = await params;
  const [areas, services] = await Promise.all([getAreas(), getServices()]);
  const a = areas.find((x) => x.slug === slug);
  if (!a) notFound();
  const crumbs: [string, string][] = [["Home", "/"], ["Where we work", "/service-areas/"], [a.name, `/service-areas/${a.slug}/`]];
  return (
    <>
      <PageHead title={`Your plumber in ${a.name}, Georgia`} intro={a.intro} crumbs={crumbs} />
      <section className="sec"><div className="wrap split">
        <div><Md>{a.body}</Md>{!!a.places?.length && <p className="places">Towns we serve include {a.places.join(", ")}.</p>}<Faqs faqs={a.faqs} /></div>
        <aside className="side"><h2>{(await getLabels()).here}</h2><ul>{services.map((s) => <li key={s.id}><Link href={`/${s.slug}/`}>{s.title}</Link></li>)}</ul></aside>
      </div></section>
      <Reviews />
      <RequestBlock /><Ld data={graph(crumbsLd(crumbs), faqLd(a.faqs))} />
    </>
  );
}
