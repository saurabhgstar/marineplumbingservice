import "server-only";
import type { Metadata } from "next";
import type { MetaTag, Faq, Post, Seo, Service, Area, Doc } from "./types";
import { getAreas, getSeo, getServices, getSite } from "./store";
import { abs, siteUrl } from "./util";

/* og: and similar tags need property= instead of name=, so MetaTags in the page adds those. */
export const isProperty = (n: string) => /^(og|fb|article|product|business|place|profile|video|music):/i.test(n);
const tagMap = (t: MetaTag[]) => { const o: Record<string, string> = {}; for (const x of t) if (x.name && x.content && !isProperty(x.name)) o[x.name] = x.content; return Object.keys(o).length ? o : undefined; };

type Input = { path: string; title: string; description?: string; image?: string; seo?: Seo; type?: "website" | "article"; published?: string; modified?: string };

export async function meta({ path, title, description, image, seo, type = "website", published, modified }: Input): Promise<Metadata> {
  const [s, site] = await Promise.all([getSeo(), getSite()]);
  const full = seo?.title?.trim() || `${title}${s.titleSuffix}`;
  const desc = seo?.description?.trim() || description || s.description;
  const url = abs(seo?.canonical?.trim() || path);
  const share = seo?.image || image || s.shareImage;
  const img = share ? abs(share) : `${siteUrl()}/og/?t=${encodeURIComponent(title)}`;
  const index = s.allowIndexing && !seo?.noindex;
  return {
    metadataBase: new URL(siteUrl()),
    title: full,
    description: desc,
    alternates: { canonical: url, types: { "application/rss+xml": `${siteUrl()}/feed.xml` } },
    robots: { index, follow: index, googleBot: { index, follow: index, "max-image-preview": "large", "max-snippet": -1 } },
    openGraph: { type, url, title: full, description: desc, siteName: site.name, locale: "en_US", images: [{ url: img }], ...(type === "article" ? { publishedTime: published, modifiedTime: modified } : {}) },
    twitter: { card: "summary_large_image", title: full, description: desc, images: [img] },
    other: tagMap([...(s.metaTags ?? []), ...(seo?.metaTags ?? [])]),
    verification: { google: s.googleVerification || undefined, other: s.bingVerification ? { "msvalidate.01": s.bingVerification } : undefined },
  };
}

const bizId = () => `${siteUrl()}/#business`;

export async function businessLd() {
  const [site, s, services, areas] = await Promise.all([getSite(), getSeo(), getServices(), getAreas()]);
  return {
    "@type": "Plumber", "@id": bizId(), name: site.name, url: `${siteUrl()}/`, telephone: site.phone, email: site.email || undefined,
    slogan: site.tagline, foundingDate: site.founded, logo: abs(site.logo), image: abs("/images/crew.jpg"), description: s.description,
    address: { "@type": "PostalAddress", streetAddress: [site.street, site.suite].filter(Boolean).join(", "), addressLocality: site.city, addressRegion: site.region, postalCode: site.zip, addressCountry: "US" },
    geo: s.latitude && s.longitude ? { "@type": "GeoCoordinates", latitude: Number(s.latitude), longitude: Number(s.longitude) } : undefined,
    openingHours: site.hoursSchema || undefined,
    areaServed: areas.map((a) => ({ "@type": "AdministrativeArea", name: `${a.name}, GA` })),
    sameAs: [site.facebook, site.instagram, site.twitter, ...site.reviewLinks.map((l) => l.url)].filter(Boolean),
    hasOfferCatalog: { "@type": "OfferCatalog", name: "Plumbing services", itemListElement: services.map((x) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: x.title, url: abs(`/${x.slug}/`) } })) },
  };
}
export const websiteLd = (name: string) => ({ "@type": "WebSite", "@id": `${siteUrl()}/#website`, url: `${siteUrl()}/`, name, publisher: { "@id": bizId() } });
export const crumbsLd = (items: [string, string][]) => ({
  "@type": "BreadcrumbList", itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(path) })),
});
export const faqLd = (faqs?: Faq[]) => (faqs?.length ? { "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) } : null);
export const serviceLd = (s: Service, areas: Area[]) => ({
  "@type": "Service", name: s.title, serviceType: s.title, description: s.summary, url: abs(`/${s.slug}/`), provider: { "@id": bizId() },
  image: s.image ? abs(s.image) : undefined, areaServed: areas.map((a) => ({ "@type": "AdministrativeArea", name: `${a.name}, GA` })),
  offers: s.price ? { "@type": "Offer", price: s.price.replace(/[^\d.]/g, ""), priceCurrency: "USD" } : undefined,
});
export const postLd = (p: Post & Doc) => ({
  "@type": "BlogPosting", headline: p.title, description: p.excerpt, datePublished: p.date, dateModified: p.updatedAt.slice(0, 10) > p.date ? p.updatedAt.slice(0, 10) : p.date,
  author: { "@type": p.author.includes("Service") ? "Organization" : "Person", name: p.author }, publisher: { "@id": bizId() }, image: p.image ? abs(p.image) : undefined, mainEntityOfPage: abs(`/${p.slug}/`),
});
export const graph = (...parts: (object | null | undefined)[]) => ({ "@context": "https://schema.org", "@graph": parts.filter(Boolean) });
