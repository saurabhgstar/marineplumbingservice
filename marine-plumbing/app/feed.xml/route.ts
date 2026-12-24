import { getPosts, getSite } from "@/lib/store";
import { abs } from "@/lib/util";
const x = (s = "") => s.replace(/[<>&'"]/g, (c) => `&#${c.charCodeAt(0)};`);
export async function GET() {
  const [site, posts] = await Promise.all([getSite(), getPosts()]);
  const items = posts.map((p) => `<item><title>${x(p.title)}</title><link>${abs(`/${p.slug}/`)}</link><guid>${abs(`/${p.slug}/`)}</guid><pubDate>${new Date(p.date).toUTCString()}</pubDate><description>${x(p.excerpt)}</description></item>`).join("");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${x(site.name)}</title><link>${abs("/")}</link><description>${x(site.tagline)}</description>${items}</channel></rss>`, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
