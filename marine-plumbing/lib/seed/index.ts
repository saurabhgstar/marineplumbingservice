import "server-only";
import type { Db } from "../db";
import { ensureAdmin } from "../auth";
import { services } from "./services";
import { posts, pages, areas, resources } from "./content";
import { areasPage, brand, code, labels, form, menu } from "./settings";
import { gallery, home, redirects, seo, site, team } from "./basics";

/* Fills an empty database with the client's content. Never touches a database that already has any. */
export async function seed(db: Db) {
  const [{ n }] = await db.all("SELECT COUNT(*) AS n FROM docs");
  if (Number(n) === 0) {
    const at = new Date().toISOString();
    const put = (collection: string, id: string, sort: number, data: object) =>
      db.run(`INSERT ${db.kind === "mysql" ? "IGNORE" : "OR IGNORE"} INTO docs (id,collection,sort,data,created_at,updated_at) VALUES (?,?,?,?,?,?)`,
        [id, collection, sort, JSON.stringify(data), at, at]);
    const many = async (collection: string, docs: Record<string, any>[]) => {
      for (const [i, d] of docs.entries()) await put(collection, `${collection}-${d.slug ?? i + 1}`.slice(0, 80), i, { published: true, ...d });
    };
    await many("services", services);
    await many("posts", posts);
    await many("pages", pages);
    await many("areas", areas);
    await many("resources", resources);
    await many("gallery", gallery);
    await many("team", team);
    await many("redirects", redirects);
    await put("home", "home", 0, home);
    await put("seo", "seo", 0, seo);
    await put("site", "site", 0, site); // last: a half-finished seed is easy to spot
  }
  await upgrade(db);
  await ensureAdmin(db);
}

/* Gives a database made by an earlier version the settings added since. Only fills gaps; edits are kept. */
async function upgrade(db: Db) {
  const patch = async (id: string, fn: (d: any) => boolean, collection = id) => {
    const [r] = await db.all("SELECT data FROM docs WHERE collection=? AND id=?", [collection, id]);
    if (!r) return false;
    const d = JSON.parse(r.data);
    const changed = fn(d);
    if (changed) await db.run("UPDATE docs SET data=? WHERE collection=? AND id=?", [JSON.stringify(d), collection, id]);
    return changed;
  };
  const at = new Date().toISOString();
  const add = async (collection: string, id: string, data: object, sort = 0) => {
    const [r] = await db.all("SELECT id FROM docs WHERE id=?", [id]);
    if (!r) await db.run(`INSERT ${db.kind === "mysql" ? "IGNORE" : "OR IGNORE"} INTO docs (id,collection,sort,data,created_at,updated_at) VALUES (?,?,?,?,?,?)`, [id, collection, sort, JSON.stringify(data), at, at]);
    return !r;
  };
  // Form wording and the notification address used to live in other settings. Carry over whatever was entered there.
  const read = async (id: string) => { const [r] = await db.all("SELECT data FROM docs WHERE collection=? AND id=?", [id, id]); return r ? JSON.parse(r.data) : {}; };
  const [s0, h0] = [await read("site"), await read("home")];
  await add("form", "form", { ...form, title: h0.formTitle || form.title, text: h0.formText || form.text, consent: s0.consent || form.consent, notifyEmail: s0.notifyEmail || "" });
  await add("menu", "menu", menu);
  await add("code", "code", code);
  await add("labels", "labels", labels);
  await patch("site", (d) => { if (d.favicon !== undefined) return false; Object.assign(d, brand, { ...d, favicon: brand.favicon }); return true; });
  // A page can be deleted on purpose, so only add this one while the marker is missing.
  await patch("seo", (d) => { if (d.areasPage) return false; d.areasPage = true; return true; }).then(async (fresh) => { if (fresh) await add("pages", "pages-service-areas", areasPage, 20); });
  await patch("site", (d) => {
    if (d.elfsightGoogle !== undefined) return false;
    for (const k of ["elfsightGoogle", "elfsightBbb", "realworkUrl", "hoursSchema"] as const) d[k] = site[k];
    d.hours ||= site.hours;
    return true;
  });
  await patch("home", (d) => {
    if (d.reviewsTitle !== undefined) return false;
    d.reviewsTitle = home.reviewsTitle; d.reviewsText = home.reviewsText;
    if (d.formText?.startsWith("Send the details and we")) d.formText = home.formText;
    return true;
  });
  await patch("pages-reviews", (d) => {
    if (d.intro !== "Read about us where you already trust the reviews.") return false;
    d.intro = pages.find((p) => p.slug === "reviews")!.intro;
    return true;
  }, "pages");
  await patch("seo", (d) => (d.latitude === "33.957501" ? ((d.latitude = seo.latitude), (d.longitude = seo.longitude), true) : false));
}
