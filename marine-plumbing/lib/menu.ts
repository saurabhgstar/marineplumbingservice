import "server-only";
import { getAreas, getMenu, getPages, getPosts, getServices } from "./store";
import type { MenuLink } from "./types";
import { pagePath } from "./util";

/* Turns "list all services here" and similar settings into real links. */
export async function autoLinks(kind?: string): Promise<MenuLink[]> {
  if (kind === "services") return (await getServices()).map((s) => ({ label: s.title, url: `/${s.slug}/` }));
  if (kind === "areas") return (await getAreas()).map((a) => ({ label: a.name, url: `/service-areas/${a.slug}/` }));
  if (kind === "posts") return (await getPosts()).slice(0, 5).map((p) => ({ label: p.title, url: `/${p.slug}/` }));
  if (kind?.startsWith("page:")) return (await getPages()).filter((p) => p.parent === kind.slice(5)).map((p) => ({ label: p.menuLabel || p.title, url: pagePath(p) }));
  return [];
}
const real = (l: MenuLink[] = []) => l.filter((x) => x.label && x.url);
export async function resolvedMenu() {
  const m = await getMenu();
  return {
    showCall: m.showCall !== false,
    header: await Promise.all(real(m.header).map(async (i) => ({ label: i.label, url: i.url, newTab: !!i.newTab, children: [...(await autoLinks(i.auto)), ...real(i.children)] }))),
    footer: await Promise.all((m.footer ?? []).filter((c) => c.title).map(async (c) => ({ title: c.title, links: [...(await autoLinks(c.auto)), ...real(c.links)] }))),
    bottom: real(m.bottom),
  };
}
