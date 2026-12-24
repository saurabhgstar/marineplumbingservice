import "server-only";
import { collections } from "./schema";
import { getGallery, getHome, getSeo, list } from "./store";
import type { Doc, Seo } from "./types";

export type Issue = { level: "fix" | "improve"; text: string };
export type Row = { label: string; path: string; edit: string; title: string; description: string; issues: Issue[]; score: number };

const words = (s = "") => s.replace(/[#*_>|\[\]()`-]/g, " ").split(/\s+/).filter(Boolean).length;

/* Checks every public page for the things that most often hold back search results. */
export async function audit(): Promise<{ rows: Row[]; site: Issue[] }> {
  const [settings, home, gallery] = await Promise.all([getSeo(), getHome(), getGallery()]);
  const rows: Row[] = [];
  const add = (label: string, path: string, edit: string, d: any, name: string, text: string, thin: number) => {
    const seo: Seo = d.seo ?? {};
    const title = seo.title?.trim() || `${name}${settings.titleSuffix}`;
    const description = seo.description?.trim() || d.summary || d.excerpt || d.intro || "";
    const issues: Issue[] = [];
    const fix = (t: string) => issues.push({ level: "fix", text: t }), improve = (t: string) => issues.push({ level: "improve", text: t });
    if (seo.noindex) improve("Hidden from search engines");
    if (title.length > 60) improve(`Title is ${title.length} characters; Google cuts it off around 60`);
    if (title.length < 20) improve("Title is very short");
    if (!description) fix("No description");
    else if (description.length > 160) improve(`Description is ${description.length} characters; keep it under 160`);
    else if (description.length < 70) improve("Description is short; aim for 110 to 160 characters");
    const key = seo.keyphrase?.trim().toLowerCase();
    if (!key) improve("No target phrase set");
    else {
      if (!title.toLowerCase().includes(key)) improve(`Title doesn’t include “${seo.keyphrase}”`);
      if (!description.toLowerCase().includes(key)) improve(`Description doesn’t include “${seo.keyphrase}”`);
      if (thin && !`${name} ${text}`.toLowerCase().includes(key)) improve(`Page text doesn’t mention “${seo.keyphrase}”`);
    }
    if (thin && words(text) < thin) improve(`Only ${words(text)} words; ${thin} or more usually does better`);
    if (d.image && "imageAlt" in d && !d.imageAlt) fix("Photo has no description");
    rows.push({ label, path, edit, title, description, issues, score: 0 });
  };
  add("Home page", "/", "/admin/s/home/", home, home.heroTitle, "", 0);
  for (const c of collections.filter((c) => c.seo)) for (const d of (await list(c.name)) as (Doc & any)[]) {
    if (d.published === false) continue;
    const body = [d.intro, d.summary, d.excerpt, d.body, ...(d.points ?? []), ...(d.faqs ?? []).flatMap((f: any) => [f.q, f.a])].filter(Boolean).join(" ");
    const long = c.name === "services" || c.name === "posts";
    add(d[c.title], c.path!(d), `/admin/c/${c.name}/${d.id}/`, d, d[c.title], body, long ? 200 : 0);
  }
  for (const k of ["title", "description"] as const) {
    const seen = new Map<string, Row>();
    for (const r of rows) { const v = r[k].toLowerCase(); if (!v) continue; const o = seen.get(v); if (o) for (const x of [r, o]) { if (!x.issues.some((i) => i.text.startsWith(`Same ${k}`))) x.issues.push({ level: "fix", text: `Same ${k} as another page` }); } else seen.set(v, r); }
  }
  for (const r of rows) r.score = Math.max(0, 100 - r.issues.reduce((n, i) => n + (i.level === "fix" ? 25 : 10), 0));
  const site: Issue[] = [];
  if (!settings.allowIndexing) site.push({ level: "fix", text: "Search engines are told not to list this site. Turn this on in SEO settings before launch." });
  if (!process.env.SITE_URL) site.push({ level: "fix", text: "SITE_URL isn’t set on the server, so canonical links and the sitemap use the wrong address." });
  if (!settings.gaId && !settings.gtmId) site.push({ level: "improve", text: "Google Analytics isn’t connected." });
  if (!settings.googleVerification) site.push({ level: "improve", text: "Google Search Console isn’t verified. Add the code, then submit the sitemap there." });
  const noAlt = gallery.filter((g) => !g.alt).length;
  if (noAlt) site.push({ level: "fix", text: `${noAlt} gallery photos have no description.` });
  return { rows, site };
}
