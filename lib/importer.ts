import "server-only";
import { db } from "./db";
import { storeFile } from "./media";
import { collections } from "./schema";
import { list, save } from "./store";

/* Copies photos, PDFs and original article text from the old WordPress site. Run it before the domain is switched over. */
export const OLD = "https://marineplumbingservice.com";
const from = () => (process.env.OLD_SITE_ORIGIN || OLD).replace(/\/$/, "");
const NAMES = [...collections.map((c) => c.name), "home", "site", "seo", "code"];
const FILE = /https:\/\/marineplumbingservice\.com\/wp-content\/uploads\/[^\s"')\\]+/g;

export async function pending() {
  const urls = new Set<string>();
  for (const n of NAMES) for (const d of await list(n)) for (const u of JSON.stringify(d).match(FILE) ?? []) urls.add(u);
  return [...urls];
}
export async function importFile(url: string) {
  if (!(await pending()).includes(url)) throw new Error("Already copied.");
  const [seen] = await (await db()).all("SELECT id FROM media WHERE source=?", [url]);
  let next = seen ? `/media/${seen.id}` : "";
  if (!next) {
    const r = await fetch(url.replace(OLD, from()), { redirect: "error", signal: AbortSignal.timeout(30_000) });
    if (!r.ok) throw new Error(`The old site answered ${r.status}.`);
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length > 25_000_000) throw new Error("Larger than 25 MB.");
    next = (await storeFile(buf, decodeURIComponent(url.split("/").pop()!), "", url)).url;
  }
  for (const n of NAMES) for (const d of await list(n)) {
    const s = JSON.stringify(d);
    // Match the whole address, so photo 1.jpg doesn't also rewrite 11.jpg or a longer name.
    const swapped = s.replace(FILE, (u) => (u === url ? next : u));
    if (swapped !== s) await save(n, d.id, JSON.parse(swapped));
  }
  return next;
}

const TEXTS: [string, string, string][] = [["posts", "posts", ""], ["pages", "pages", "?slug=privacy,acceptable-use-policy&per_page=20"]];
export async function importTexts() {
  const { default: Turndown } = await import("turndown");
  const td = new Turndown({ headingStyle: "atx", bulletListMarker: "-" }); td.remove(["script", "style", "form", "iframe", "button"]);
  let n = 0;
  for (const [name, api, q] of TEXTS) {
    const r = await fetch(`${from()}/wp-json/wp/v2/${api}${q}`, { signal: AbortSignal.timeout(30_000) });
    if (!r.ok) throw new Error(`The old site answered ${r.status}.`);
    for (const p of (await r.json()) as any[]) {
      const hit = (await list<any>(name)).find((d) => d.slug === p.slug);
      const body = td.turndown(p.content?.rendered ?? "").replace(/\n{3,}/g, "\n\n").trim();
      if (!body) continue;
      const title = td.turndown(p.title?.rendered ?? "").replace(/\\/g, "") || p.slug;
      if (hit) await save(name, hit.id, { ...hit, body, ...(name === "posts" ? { title } : {}) });
      else if (name === "posts") await save(name, null, { title, slug: p.slug, body, date: String(p.date).slice(0, 10), author: "Marine Plumbing Service", category: "Plumbing", excerpt: td.turndown(p.excerpt?.rendered ?? "").slice(0, 200), faqs: [], published: true });
      n++;
    }
  }
  return n;
}
