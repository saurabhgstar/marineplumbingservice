import { Ld, PageHead, RequestBlock } from "@/components/blocks";
import { crumbsLd, graph, meta } from "@/lib/seo";
import { getPage, getSite } from "@/lib/store";

export const generateMetadata = async () => { const p = await getPage("contact"); return meta({ path: "/contact/", title: p?.title ?? "Contact", description: p?.intro, seo: p?.seo }); };
export default async function Contact() {
  const [p, site] = await Promise.all([getPage("contact"), getSite()]);
  const crumbs: [string, string][] = [["Home", "/"], ["Contact", "/contact/"]];
  const q = encodeURIComponent(`${site.street}, ${site.city}, ${site.region} ${site.zip}`);
  return (
    <>
      <PageHead title={p?.title ?? "Contact"} intro={p?.intro} crumbs={crumbs} />
      <RequestBlock title="Send us the details" text="The more you tell us, the better prepared we’ll be. If you have a tankless heater, include the model and any error code." />
      <section className="map"><iframe title={`Map showing ${site.street}, ${site.city}`} src={`https://www.google.com/maps?q=${q}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" /></section>
      <Ld data={graph(crumbsLd(crumbs))} />
    </>
  );
}
