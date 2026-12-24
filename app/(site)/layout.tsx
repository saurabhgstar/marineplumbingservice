import Image from "next/image";
import Link from "next/link";
import Script from "next/script";
import "./site.css";
import Header from "@/components/Header";
import Motion from "@/components/Motion";
import { Ld, Water } from "@/components/blocks";
import { businessLd, graph, websiteLd } from "@/lib/seo";
import { getAreas, getSeo, getServices, getSite } from "@/lib/store";
import { tel } from "@/lib/util";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [site, seo, services, areas, biz] = await Promise.all([getSite(), getSeo(), getServices(), getAreas(), businessLd()]);
  const t = tel(site.phone);
  const ok = (s?: string) => (s && /^[A-Z0-9-]+$/i.test(s) ? s : "");
  const ga = ok(seo.gaId), gtm = ok(seo.gtmId);
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      {site.announcement && <p className="notice">{site.announcementUrl ? <a href={site.announcementUrl}>{site.announcement}</a> : site.announcement}</p>}
      <Header name={site.name} logo={site.logo} phone={site.phone} tel={t} services={services.map((s) => ({ label: s.title, href: `/${s.slug}/` }))} />
      <main id="main">{children}</main>
      <footer className="foot">
        <Water flip />
        <div className="wrap foot-in">
          <div className="foot-brand"><Image src={site.logoLight} alt={`${site.name} logo`} width={408} height={267} sizes="200px" /><p>{site.footerNote}</p></div>
          <div><h2>Services</h2><ul>{services.map((s) => <li key={s.id}><Link href={`/${s.slug}/`}>{s.title}</Link></li>)}</ul></div>
          <div><h2>Company</h2><ul>{[["About us", "/about-us/"], ["Gallery", "/gallery/"], ["Recent projects", "/recent-projects/"], ["Reviews", "/reviews/"], ["Resources", "/resources/"], ["Advice", "/blog/"], ["Contact", "/contact/"]].map(([l, h]) => <li key={h}><Link href={h}>{l}</Link></li>)}</ul></div>
          <div><h2>Where we work</h2><ul>{areas.map((a) => <li key={a.id}><Link href={`/service-areas/${a.slug}/`}>{a.name}</Link></li>)}</ul>
            <address><a href={t}>{site.phone}</a>{site.email && <><br /><a href={`mailto:${site.email}`}>{site.email}</a></>}<br />{site.street}<br />{site.suite && <>{site.suite}<br /></>}{site.city}, {site.region} {site.zip}</address></div>
        </div>
        <div className="wrap foot-end">
          <p>© {new Date().getFullYear()} {site.name} State licensed and insured.</p>
          <ul>{[["Facebook", site.facebook], ["Instagram", site.instagram], ["X (Twitter)", site.twitter]].map(([l, u]) => u && <li key={l}><a href={u} target="_blank" rel="noopener">{l}</a></li>)}<li><Link href="/privacy/">Privacy</Link></li><li><Link href="/acceptable-use-policy/">Acceptable use</Link></li></ul>
        </div>
      </footer>
      <div className="callbar"><a href={t}>Call now</a><Link href="/contact/">Request service</Link></div>
      <Motion />
      <Ld data={graph(biz, websiteLd(site.name))} />
      {gtm && <Script id="gtm" strategy="afterInteractive">{`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtm}');`}</Script>}
      {ga && <><Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" /><Script id="ga" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga}');`}</Script></>}
    </>
  );
}
