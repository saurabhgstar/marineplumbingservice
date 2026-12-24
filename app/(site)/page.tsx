import Link from "next/link";
import HeroStory from "@/components/HeroStory";
import HomeCheck from "@/components/HomeCheck";
import Photo from "@/components/Photo";
import ServicePicker from "@/components/ServicePicker";
import { Faqs, Ld, Offers, RequestBlock, Reviews, Strip } from "@/components/blocks";
import { faqLd, graph, meta } from "@/lib/seo";
import { getGallery, getHome, getServices, getSite } from "@/lib/store";
import { isExternal, tel } from "@/lib/util";

export const generateMetadata = async () => { const h = await getHome(); return meta({ path: "/", title: h.heroTitle, description: h.heroText, seo: h.seo }); };

export default async function HomePage() {
  const [h, site, services, gallery] = await Promise.all([getHome(), getSite(), getServices(), getGallery()]);
  const t = tel(site.phone);
  const work = [...gallery.filter((p) => p.featured), ...gallery.filter((p) => !p.featured)].filter((p) => p.category !== "The crew").slice(0, 8);
  const fin = site.financingUrl || "/contact/";
  return (
    <>
      <HeroStory steps={h.steps} enabled={site.enable3d}>
        <h1>{h.heroTitle}</h1>
        <p>{h.heroText}</p>
        <div className="actions"><Link className="btn big" href="#request">Request service</Link><a className="btn big ghost" href={t}>Call {site.phone}</a></div>
      </HeroStory>
      <div className="flow" data-pipe>
        <section className="sec tee"><div className="wrap">
          <div className="sec-head"><h2 data-in="wipe">{h.servicesTitle}</h2><p>{h.servicesText}</p></div>
          <ServicePicker enabled={site.enable3d} services={services.map(({ slug, title, symptom, summary, scene }) => ({ slug, title, symptom, summary, scene }))} />
        </div></section>
        <Reviews />
        <section className="sec"><div className="wrap"><Offers /></div></section>
        <section className="sec tee crew"><div className="wrap">
          <div className="crew-photo" data-in="open"><Photo src={h.crewImage} alt="The Marine Plumbing crew with two tankless water heaters" width={1115} height={741} sizes="(max-width: 900px) 100vw, 60vw" /></div>
          <div className="crew-copy"><h2 data-in="wipe">{h.crewTitle}</h2><p>{h.crewText}</p><Link className="link" href="/about-us/">Meet the crew</Link></div>
        </div></section>
        <section className="sec tee"><div className="wrap">
          <div className="sec-head"><h2 data-in="wipe">{h.checkTitle}</h2><p>{h.checkText}</p></div>
          <HomeCheck tel={t} phone={site.phone} />
        </div></section>
        <section className="sec tee work"><div className="wrap"><div className="sec-head"><h2 data-in="wipe">{h.workTitle}</h2><p>{h.workText} <Link href="/gallery/">See all photos</Link></p></div></div><Strip photos={work.map(({ id, image, alt }) => ({ id, image, alt }))} /></section>
        <section className="sec tee"><div className="wrap split">
          <Faqs faqs={h.faqs} />
          <aside className="finance" data-in="rise"><h2>{h.financeTitle}</h2><p>{h.financeText}</p><a className="btn" href={fin} {...(isExternal(fin) ? { target: "_blank", rel: "noopener" } : {})}>{site.financingUrl ? "Prequalify now" : "Ask about financing"}</a></aside>
        </div></section>
      </div>
      <RequestBlock />
      <Ld data={graph(faqLd(h.faqs))} />
    </>
  );
}
