import "server-only";
import { audit } from "./audit";
import { getMenu, list } from "./store";
import type { Doc, Page } from "./types";
import { pagePath } from "./util";

export type Node = { key: string; title: string; path: string; edit: string; hidden?: boolean; noindex?: boolean; score?: number; inMenu?: boolean; kids: Node[]; add?: { label: string; href: string }; more?: { label: string; href: string } };

/* Every page of the website, with subpages under their main page. */
export async function pageTree(): Promise<Node[]> {
  const [pages, services, areas, posts, { rows }, menu] = await Promise.all([list<Page>("pages"), list<any>("services"), list<any>("areas"), list<any>("posts"), audit(), getMenu()]);
  const score = new Map(rows.map((r) => [r.path, r.score]));
  const linked = new Set([...menu.header.flatMap((m) => [m.url, ...(m.children ?? []).map((c) => c.url)]), ...menu.footer.flatMap((c) => (c.links ?? []).map((l) => l.url)), ...menu.bottom.map((l) => l.url)]);
  const auto = new Set([...menu.header, ...menu.footer].map((x) => x.auto));
  const node = (coll: string, d: any, path: string, title: string, viaAuto = false): Node => ({ key: d.id, title, path, edit: `/admin/c/${coll}/${d.id}/`, hidden: d.published === false, noindex: !!d.seo?.noindex, score: score.get(path), inMenu: linked.has(path) || viaAuto, kids: [] });
  const page = (p: Page & Doc) => node("pages", p, pagePath(p), p.menuLabel || p.title);
  const out: Node[] = [{ key: "home", title: "Home", path: "/", edit: "/admin/s/home/", score: score.get("/"), inMenu: true, kids: [] }];
  const names: Record<string, string> = { "about-us": "About us", services: "Services", "service-areas": "Service areas", "recent-projects": "Recent projects", gallery: "Gallery", reviews: "Reviews", resources: "Resources", blog: "Blog", contact: "Contact", privacy: "Privacy policy", "acceptable-use-policy": "Acceptable use policy" };
  const order = Object.keys(names);
  for (const p of pages.filter((p) => !p.parent || !pages.some((x) => x.slug === p.parent)).sort((a, b) => (order.indexOf(a.slug) + 99) % 99 - ((order.indexOf(b.slug) + 99) % 99))) {
    const n = page(p); n.title = p.menuLabel || names[p.slug] || p.title;
    n.kids = pages.filter((x) => x.parent === p.slug).map(page);
    n.add = { label: "Add subpage", href: `/admin/c/pages/new/?under=${p.slug}` };
    if (p.slug === "services") { n.kids = [...services.map((s) => node("services", s, `/${s.slug}/`, s.title, auto.has("services"))), ...n.kids]; n.add = { label: "Add service", href: "/admin/c/services/new/" }; n.more = { label: "Change order", href: "/admin/c/services/" }; }
    if (p.slug === "service-areas") { n.kids = [...areas.map((a) => node("areas", a, `/service-areas/${a.slug}/`, a.name, auto.has("areas"))), ...n.kids]; n.add = { label: "Add area", href: "/admin/c/areas/new/" }; n.more = { label: "Change order", href: "/admin/c/areas/" }; }
    if (p.slug === "blog") { n.add = { label: "Add article", href: "/admin/c/posts/new/" }; n.more = { label: `${posts.length} articles`, href: "/admin/c/posts/" }; }
    if (p.slug === "recent-projects") { n.add = { label: "Add project", href: "/admin/c/projects/new/" }; n.more = { label: "All projects", href: "/admin/c/projects/" }; }
    if (p.slug === "gallery") { n.add = { label: "Add photo", href: "/admin/c/gallery/new/" }; n.more = { label: "All photos", href: "/admin/c/gallery/" }; }
    if (p.slug === "reviews") { n.add = undefined; n.more = { label: "All reviews", href: "/admin/c/reviews/" }; }
    if (p.slug === "resources") { n.add = { label: "Add link", href: "/admin/c/resources/new/" }; n.more = { label: "All links", href: "/admin/c/resources/" }; }
    if (p.slug === "contact") n.more = { label: "Form settings", href: "/admin/s/form/" };
    if (p.slug === "about-us") n.more = { label: "Team", href: "/admin/c/team/" };
    out.push(n);
  }
  return out;
}
/* Suggestions for link boxes: address, tab, page name. */
export async function linkChoices() { const flat = (n: Node[]): Node[] => n.flatMap((x) => [x, ...flat(x.kids)]); return flat(await pageTree()).map((n) => `${n.path}\t${n.title}`); }
