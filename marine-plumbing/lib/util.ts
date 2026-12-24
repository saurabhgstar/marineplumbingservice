export const tel = (phone: string) => `tel:+1${phone.replace(/\D/g, "").replace(/^1/, "")}`;
export const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_-]+/g, "-").slice(0, 100);
export const longDate = (d?: string) => (d ? new Date(d.slice(0, 10) + "T12:00:00Z").toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }) : "");
export const pagePath = (p: { slug: string; parent?: string }) => `/${p.parent ? `${p.parent}/` : ""}${p.slug}/`;
export const siteUrl = () => (process.env.SITE_URL || "http://localhost:3000").replace(/\/$/, "");
export const abs = (p: string) => (/^https?:/.test(p) ? p : siteUrl() + (p.startsWith("/") ? p : `/${p}`));
export const isExternal = (u: string) => /^https?:/.test(u);
/* JSON inside a <script> tag must not be able to close it. */
export const safeJson = (o: unknown) => JSON.stringify(o).replace(/</g, "\\u003c");
export const RESERVED = ["about-us", "services", "gallery", "reviews", "recent-projects", "resources", "contact", "blog", "service-areas", "admin", "api", "media", "images"];
