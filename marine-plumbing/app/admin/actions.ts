"use server";
import { redirect } from "next/navigation";
import { checkPassword, createUser, hashPassword, requireUser, signIn, signOut } from "@/lib/auth";
import { db } from "@/lib/db";
import { tooMany } from "@/lib/limit";
import { collection, collections, FIXED_PAGES, single, type Field } from "@/lib/schema";
import { get, list, remove, reorder, save } from "@/lib/store";
import { emails, mailTest } from "@/lib/mail";
import { lock } from "@/lib/secret";
import { pagePath, RESERVED, slugify } from "@/lib/util";
import type { LeadStatus } from "@/lib/types";

export type Result = { ok?: boolean; id?: string; message?: string; errors?: Record<string, string> };

export async function login(_: Result, f: FormData): Promise<Result> {
  const email = String(f.get("email") ?? ""), password = String(f.get("password") ?? "");
  if (await tooMany("login", 8, 15)) return { message: "Too many attempts. Wait 15 minutes and try again." };
  if (!email || !password || !(await signIn(email, password))) return { message: "That email and password don’t match an account." };
  redirect("/admin/");
}
export async function logout() { await signOut(); redirect("/admin/login/"); }

/* Keeps only the fields described in the schema, in the right shape. */
function clean(fields: Field[], input: any) {
  const out: Record<string, any> = {};
  for (const f of fields) {
    const v = input?.[f.name];
    if (f.type === "boolean") out[f.name] = v === undefined ? !!f.default : !!v;
    else if (f.type === "number") out[f.name] = Number(v) || 0;
    else if (f.type === "lines" || f.type === "images") out[f.name] = (Array.isArray(v) ? v : []).map((x) => String(x).trim()).filter(Boolean).slice(0, 100);
    else if (f.type === "list") out[f.name] = (Array.isArray(v) ? v : []).slice(0, 60).map((x) => clean(f.fields!, x)).filter((x) => Object.values(x).some((y) => (Array.isArray(y) ? y.length : y)));
    else if (f.type === "color") out[f.name] = /^#[0-9a-f]{6}$/i.test(String(v)) ? String(v).toLowerCase() : "";
    else if (f.type === "link") { const u = String(v ?? "").trim(); out[f.name] = !u || /^(https?:\/\/|\/(?!\/)|#|mailto:|tel:)/i.test(u) ? u : /^[\w-]+(\.[\w-]+)+/.test(u) ? `https://${u}` : `/${u.replace(/^\/+/, "")}`; }
    else out[f.name] = String(v ?? "").trim().slice(0, 200_000);
    if ((f.type === "url" || f.type === "image") && out[f.name] && !/^(https?:\/\/|\/(?!\/)|mailto:|tel:)/i.test(out[f.name])) out[f.name] = `https://${out[f.name]}`;
  }
  return out;
}
const cleanSeo = (s: any) => ({ title: String(s?.title ?? "").trim(), description: String(s?.description ?? "").trim(), keyphrase: String(s?.keyphrase ?? "").trim(), image: String(s?.image ?? "").trim(), canonical: String(s?.canonical ?? "").trim(), noindex: !!s?.noindex, metaTags: (Array.isArray(s?.metaTags) ? s.metaTags : []).slice(0, 20).map((m: any) => ({ name: String(m?.name ?? "").trim(), content: String(m?.content ?? "").trim() })).filter((m: any) => m.name && m.content) });
const missing = (fields: Field[], d: any) => Object.fromEntries(fields.filter((f) => f.required && !d[f.name]).map((f) => [f.name, `${f.label} is needed`]));

export async function saveDoc(name: string, id: string | null, input: any): Promise<Result> {
  await requireUser();
  const c = collection(name); if (!c) return { message: "Unknown content type." };
  const before = id ? ((await get(name, id)) as any) : null;
  if (id && !before) return { message: "This was deleted by someone else." };
  const d = clean(c.fields, input);
  if (c.seo) d.seo = cleanSeo(input.seo);
  const hasSlug = c.fields.some((f) => f.type === "slug");
  if (hasSlug) {
    d.slug = slugify(d.slug || d[c.title]);
    if (name === "pages" && before && FIXED_PAGES.includes(before.slug)) d.slug = before.slug;
  }
  const errors: Record<string, string> = missing(c.fields, d);
  const below = name === "pages" && before ? (await list<any>("pages")).filter((x) => x.parent === before.slug) : [];
  if (name === "pages") {
    if (before && FIXED_PAGES.includes(before.slug)) d.parent = "";
    if (d.parent) {
      const up = (await list<any>("pages")).find((x) => x.slug === d.parent);
      if (!up || up.id === id || up.parent) errors.parent = "Choose a main page";
      else if (below.length) errors.parent = "This page has subpages of its own, so it has to stay a main page";
    }
  }
  if (hasSlug && d.slug) {
    if (name !== "areas" && !d.parent && RESERVED.includes(d.slug) && before?.slug !== d.slug) errors.slug = "The site already uses this address";
    for (const o of name === "areas" ? ["areas"] : ["services", "posts", "pages"]) if ((await list<any>(o)).some((x) => x.slug === d.slug && x.id !== id)) errors.slug = "Another page already uses this address";
  }
  if (Object.keys(errors).length) return { errors, message: "Not saved yet. Check the fields marked below." };
  const newId = await save(name, id, d, id ? undefined : c.sortable ? (await list(name)).length : 0);
  if (before && hasSlug && c.path!(before) !== c.path!(d)) await moved(c.path!(before), c.path!(d));
  // Subpages move along with their main page.
  if (before && before.slug !== d.slug) for (const k of below) { await save("pages", k.id, { ...k, parent: d.slug }); await moved(pagePath(k), pagePath({ ...k, parent: d.slug })); }
  return { ok: true, id: newId };
}
async function moved(from: string, to: string) {
    for (const r of await list<any>("redirects")) { if (r.from === to) await remove("redirects", r.id); else if (r.to === from) await save("redirects", r.id, { from: r.from, to }); }
    await save("redirects", null, { from, to });
}
export async function deleteDoc(name: string, id: string): Promise<Result> {
  await requireUser();
  if (!collection(name)) return { message: "Unknown content type." };
  const d = (await get(name, id)) as any;
  if (name === "pages" && FIXED_PAGES.includes(d?.slug)) return { message: "The site needs this page. You can edit it, but not delete it." };
  if (name === "pages" && (await list<any>("pages")).some((x) => x.parent === d?.slug)) return { message: "This page has subpages. Move or delete those first." };
  await remove(name, id);
  return { ok: true };
}
export async function sortDocs(name: string, ids: string[]) { await requireUser(); if (collection(name)?.sortable) await reorder(name, ids.map(String)); }

export async function saveSingle(name: string, input: any): Promise<Result> {
  const s = single(name); if (!s) return { message: "Unknown settings." };
  await requireUser(s.editors ? undefined : "admin");
  const doc = s.doc ?? name, before = ((await get(doc, doc)) ?? {}) as any;
  const fields = s.sections.flatMap((x) => x.fields);
  const d = clean(fields, input);
  if (s.seo) d.seo = cleanSeo(input.seo);
  // Passwords never go to the browser. An empty box means "keep the one I saved".
  for (const f of fields) if (f.type === "password") d[f.name] = d[f.name] ? lock(d[f.name]) : before[f.name] ?? "";
  const errors = missing(fields, d);
  if (name === "form") {
    const to = String(d.notifyEmail).split(/[\s,;]+/).filter(Boolean);
    if (to.length !== emails(d.notifyEmail).length) errors.notifyEmail = "Check these email addresses";
    if (!d.topics.length) errors.topics = "Keep at least one choice";
  }
  if (Object.keys(errors).length) return { errors, message: "Not saved yet. Check the fields marked below." };
  await save(doc, doc, { ...before, ...d });
  return { ok: true };
}

export async function sendTest(to: string): Promise<Result> {
  const me = await requireUser("admin");
  if (emails(to).length !== 1) return { message: "Enter one email address." };
  if (await tooMany("mailtest", 8, 10, me.id)) return { message: "Too many tests. Wait a few minutes." };
  try { await mailTest(to.trim()); return { ok: true, message: `Sent to ${to.trim()}. Check the spam folder too.` }; }
  catch (e: any) {
    const c = e.code ?? "";
    return { message: c === "EAUTH" ? "The mail server refused the username or password." : /ETIMEDOUT|ECONNECTION|ESOCKET|EDNS|ENOTFOUND|ECONNREFUSED/.test(c) ? "Couldn’t reach the mail server. Check the server name and port." : `Not sent: ${String(e.message).slice(0, 200)}` };
  }
}

export async function updateLead(id: string, patch: { status?: LeadStatus; notes?: string }): Promise<Result> {
  await requireUser();
  const l = await get("leads", id); if (!l) return { message: "This request was deleted." };
  await save("leads", id, { ...l, ...(patch.status && ["new", "contacted", "scheduled", "done", "spam"].includes(patch.status) ? { status: patch.status } : {}), ...(patch.notes !== undefined ? { notes: String(patch.notes).slice(0, 10_000) } : {}) });
  return { ok: true };
}
export async function deleteLead(id: string) { await requireUser(); await remove("leads", id); redirect("/admin/leads/"); }

const norm = (s: string) => { let p = s.trim(); try { p = /^https?:/.test(p) ? new URL(p).pathname : p; } catch { /* keep as typed */ } return `/${p.replace(/^\/+/, "")}`; };
export async function addRedirect(from: string, to: string): Promise<Result> {
  await requireUser("admin");
  if (!from.trim() || !to.trim()) return { message: "Enter both addresses." };
  const f = norm(from), t = /^https?:/.test(to.trim()) ? to.trim() : norm(to);
  if (f.replace(/\/$/, "") === t.replace(/\/$/, "")) return { message: "Both addresses are the same." };
  if ((await list<any>("redirects")).some((r) => r.from.replace(/\/$/, "") === f.replace(/\/$/, ""))) return { message: "That old address already has a redirect." };
  await save("redirects", null, { from: f, to: t });
  return { ok: true };
}
export async function deleteRedirect(id: string) { await requireUser("admin"); await remove("redirects", id); }

const weak = (p: string) => (p.length < 10 ? "Use at least 10 characters." : null);
export async function addUser(_: Result, f: FormData): Promise<Result> {
  await requireUser("admin");
  const email = String(f.get("email") ?? "").trim(), name = String(f.get("name") ?? "").trim(), password = String(f.get("password") ?? "");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !name) return { message: "Enter a name and a valid email." };
  const w = weak(password); if (w) return { message: w };
  try { await createUser({ email, name, role: String(f.get("role")), password }); } catch { return { message: "Someone already uses that email." }; }
  return { ok: true, message: `${name} can sign in now.` };
}
export async function deleteUser(id: string): Promise<Result> {
  const me = await requireUser("admin");
  if (id === me.id) return { message: "You can’t delete your own account." };
  const d = await db();
  await d.run("DELETE FROM sessions WHERE user_id=?", [id]); await d.run("DELETE FROM users WHERE id=?", [id]);
  return { ok: true };
}
export async function changePassword(_: Result, f: FormData): Promise<Result> {
  const me = await requireUser();
  const old = String(f.get("old") ?? ""), next = String(f.get("next") ?? "");
  if (await tooMany("password", 6, 15, me.id)) return { message: "Too many attempts. Wait 15 minutes and try again." };
  const d = await db();
  const [u] = await d.all("SELECT hash FROM users WHERE id=?", [me.id]);
  if (!(await checkPassword(old, u.hash))) return { message: "Your current password isn’t right." };
  const w = weak(next); if (w) return { message: w };
  await d.run("UPDATE users SET hash=? WHERE id=?", [await hashPassword(next), me.id]);
  await d.run("DELETE FROM sessions WHERE user_id=?", [me.id]);
  await signIn(me.email, next);
  return { ok: true, message: "Password changed. Other devices have been signed out." };
}
export async function updateMedia(id: string, alt: string) { await requireUser(); await (await db()).run("UPDATE media SET alt=? WHERE id=?", [alt.trim().slice(0, 300), id]); }
export async function deleteMedia(id: string): Promise<Result> {
  await requireUser();
  const url = `/media/${id}`;
  for (const c of [...collections.map((x) => x.name), "home", "site", "seo", "code"]) for (const d of await list<any>(c)) if (JSON.stringify(d).includes(url)) return { message: `Still used in ${collection(c)?.label ?? single(c)?.label}. Replace it there first.` };
  await (await db()).run("DELETE FROM media WHERE id=?", [id]);
  return { ok: true };
}
