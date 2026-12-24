import "server-only";
import { labels } from "./seed/settings";
import { randomUUID } from "node:crypto";
import { db } from "./db";
import type { Area, Code, Doc, Form, Home, Menu, Page, Post, Project, Photo, Redirect, Resource, Review, Service, Site, SeoSettings, TeamMember, Lead } from "./types";

/* Every kind of content is a JSON document in one table. Reads come from memory and are
   refreshed after each save, or after 30 seconds if another server process made the change. */
const TTL = 30_000;
const g = globalThis as unknown as { __cache?: Map<string, { at: number; docs: Promise<Doc[]> }> };
const cache = (g.__cache ??= new Map());
const now = () => new Date().toISOString();

const parse = (r: any): Doc => ({ ...JSON.parse(r.data), id: r.id, sort: Number(r.sort), createdAt: r.created_at, updatedAt: r.updated_at });

export function list<T = Doc>(collection: string): Promise<(T & Doc)[]> {
  const hit = cache.get(collection);
  if (hit && Date.now() - hit.at < TTL) return hit.docs as Promise<(T & Doc)[]>;
  const docs = (async () => {
    const rows = await (await db()).all("SELECT * FROM docs WHERE collection=? ORDER BY sort, created_at DESC", [collection]);
    return rows.map(parse);
  })();
  cache.set(collection, { at: Date.now(), docs });
  docs.catch(() => cache.delete(collection));
  return docs as Promise<(T & Doc)[]>;
}

export async function get(collection: string, id: string) {
  const [r] = await (await db()).all("SELECT * FROM docs WHERE collection=? AND id=?", [collection, id]);
  return r ? parse(r) : null;
}

export async function save(collection: string, id: string | null, data: Record<string, any>, sort?: number) {
  const d = await db();
  const { id: _i, createdAt: _c, updatedAt: _u, sort: _s, ...clean } = data;
  const json = JSON.stringify(clean);
  if (id && (await get(collection, id))) {
    await d.run("UPDATE docs SET data=?, updated_at=? WHERE collection=? AND id=?", [json, now(), collection, id]);
    if (sort !== undefined) await d.run("UPDATE docs SET sort=? WHERE collection=? AND id=?", [sort, collection, id]);
  } else {
    id ||= randomUUID();
    await d.run("INSERT INTO docs (id, collection, sort, data, created_at, updated_at) VALUES (?,?,?,?,?,?)", [id, collection, sort ?? 0, json, now(), now()]);
  }
  cache.delete(collection);
  return id;
}

export async function remove(collection: string, id: string) {
  await (await db()).run("DELETE FROM docs WHERE collection=? AND id=?", [collection, id]);
  cache.delete(collection);
}

export async function reorder(collection: string, ids: string[]) {
  const d = await db();
  for (let i = 0; i < ids.length; i++) await d.run("UPDATE docs SET sort=? WHERE collection=? AND id=?", [i, collection, ids[i]]);
  cache.delete(collection);
}

const live = <T extends Doc>(docs: T[]) => docs.filter((d) => (d as any).published !== false);
const one = async <T>(name: string) => (await list<T>(name))[0] as T & Doc;

export const getSite = () => one<Site>("site");
export const getHome = () => one<Home>("home");
export const getSeo = () => one<SeoSettings>("seo");
export const getForm = () => one<Form>("form");
export const getMenu = () => one<Menu>("menu");
export const getCode = () => one<Code>("code");
export const getServices = async () => live(await list<Service>("services"));
export const getPosts = async () =>
  live(await list<Post>("posts"))
    .filter((p) => !p.date || p.date <= now().slice(0, 10))
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
export const getProjects = async () => live(await list<Project>("projects"));
export const getGallery = async () => live(await list<Photo>("gallery"));
export const getTeam = async () => live(await list<TeamMember>("team"));
export const getReviews = async () => live(await list<Review>("reviews"));
export const getResources = async () => live(await list<Resource>("resources"));
export const getAreas = async () => live(await list<Area>("areas"));
export const getPages = async () => live(await list<Page>("pages"));
export const getPage = async (slug: string) => (await list<Page>("pages")).find((p) => p.slug === slug) ?? null;
export const getRedirects = () => list<Redirect>("redirects");
export const getLeads = async () => (await list<Lead>("leads")).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

export async function getLabels(): Promise<typeof labels> {
  const d = (await one<any>("labels")) ?? {};
  return Object.fromEntries(Object.entries(labels).map(([k, v]) => [k, d[k] || v])) as typeof labels;
}
