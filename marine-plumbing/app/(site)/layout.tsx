import type { Metadata, Viewport } from "next";
import parse from "html-react-parser";
import "@fontsource-variable/archivo/wdth.css";
import "../base.css";
import Image from "next/image";
import Link from "next/link";
import Script from "next/script";
import "./site.css";
import Header from "@/components/Header";
import Motion from "@/components/Motion";
import { Ld, Water } from "@/components/blocks";
import { businessLd, graph, isProperty, websiteLd } from "@/lib/seo";
import { resolvedMenu } from "@/lib/menu";
import { getCode, getSeo, getSite } from "@/lib/store";
import type { MenuLink } from "@/lib/types";
import { tel } from "@/lib/util";

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0f2a4a" };
// Content comes from the dashboard, so pages are built on request from memory.
export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const v = (await getSite()).updatedAt.replace(/\D/g, "");
  return { icons: { icon: [{ url: `/site-icon/32.png?v=${v}`, sizes: "32x32", type: "image/png" }, { url: `/site-icon/192.png?v=${v}`, sizes: "192x192", type: "image/png" }], apple: `/site-icon/180.png?v=${v}` } };
}

const L = ({ l }: { l: MenuLink }) => l.newTab || !l.url.startsWith("/") ? <a href={l.url} {...(l.newTab ? { target: "_blank", rel: "noopener" } : {})}>{l.label}</a> : <Link href={l.url}>{l.label}</Link>;
const hex = (c?: string) => (c && /^#[0-9a-f]{6}$/i.test(c) ? c : undefined);
/* Code pasted in the dashboard. It's placed in the page as written, so scripts run just as they would in a hand-made page. */
const Raw = ({ html }: { html?: string }) => (html?.trim() ? <div style={{ display: "contents" }} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: html }} /> : null);

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [site, seo, menu, code, biz] = await Promise.all([getSite(), getSeo(), resolvedMenu(), getCode(), businessLd()]);
  const t = tel(site.phone);
  const ok = (s?: string) => (s && /^[A-Z0-9-]+$/i.test(s) ? s : "");
  const ga = ok(seo.gaId), gtm = ok(seo.gtmId);
  const colors = Object.fromEntries(([["--navy", site.colorNavy], ["--red", site.colorRed], ["--blue", site.colorBlue]] as const).flatMap(([k, v]) => (hex(v) ? [[k, v]] : []))) as React.CSSProperties;
  return (
    <html lang="en-US" data-scroll-behavior="smooth" style={colors} suppressHydrationWarning>
      <head>
        {(seo.metaTags ?? []).filter((m) => m.name && m.content && isProperty(m.name)).map((m) => <meta key={m.name + m.content} property={m.name} content={m.content} />)}
        {code?.header?.trim() ? parse(code.header.trim(), { trim: true }) : null}
      </head>
      <body suppressHydrationWarning>
      <Raw html={code?.body} />
      <a className="skip" href="#main">Skip to content</a>
      {site.announcement && <p className="notice">{site.announcementUrl ? <a href={site.announcementUrl}>{site.announcement}</a> : site.announcement}</p>}
      <Header name={site.name} logo={site.logo || "/images/logo-red.png"} phone={site.phone} tel={t} items={menu.header} showCall={menu.showCall} />
      <main id="main">{children}</main>
      <footer className="foot">
        <Water flip />
        <div className="wrap foot-in">
          <div className="foot-brand"><Image src={site.logoLight || "/images/logo-white.png"} alt={`${site.name} logo`} width={408} height={267} sizes="200px" /><p>{site.footerNote}</p>
            <address><a href={t}>{site.phone}</a>{site.email && <><br /><a href={`mailto:${site.email}`}>{site.email}</a></>}<br />{site.street}<br />{site.suite && <>{site.suite}<br /></>}{site.city}, {site.region} {site.zip}</address></div>
          {menu.footer.map((c) => <div key={c.title}><h2>{c.title}</h2><ul>{c.links.map((l) => <li key={l.url + l.label}><L l={l} /></li>)}</ul></div>)}
        </div>
        <div className="wrap foot-end">
          <p>© {new Date().getFullYear()} {site.name} State licensed and insured.</p>
          <ul>{[["Facebook", site.facebook], ["Instagram", site.instagram], ["X (Twitter)", site.twitter]].map(([l, u]) => u && <li key={l}><a href={u} target="_blank" rel="noopener">{l}</a></li>)}{menu.bottom.map((l) => <li key={l.url + l.label}><L l={l} /></li>)}</ul>
        </div>
      </footer>
      <div className="callbar"><a href={t}>Call now</a><Link href="/contact/">Request service</Link></div>
      <Motion />
      <Ld data={graph(biz, websiteLd(site.name))} />
      {gtm && <Script id="gtm" strategy="afterInteractive">{`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtm}');`}</Script>}
      {ga && <><Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" /><Script id="ga" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga}');`}</Script></>}
      <Raw html={code?.footer} />
      </body>
    </html>
  );
}
