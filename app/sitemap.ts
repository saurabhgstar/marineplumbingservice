import type { MetadataRoute } from "next";
import { getAreas, getPages, getPosts, getServices } from "@/lib/store";
import { abs, pagePath } from "@/lib/util";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [pages, services, posts, areas] = await Promise.all([getPages(), getServices(), getPosts(), getAreas()]);
  const ok = (d: { seo?: { noindex?: boolean; canonical?: string } }) => !d.seo?.noindex && !d.seo?.canonical;
  const row = (path: string, d: { updatedAt: string; image?: string }) => ({ url: abs(path), lastModified: d.updatedAt, images: d.image ? [abs(d.image)] : undefined });
  const newest = [...pages, ...services, ...posts].map((d) => d.updatedAt).sort().pop() ?? new Date().toISOString();
  return [
    { url: abs("/"), lastModified: newest },
    ...pages.filter(ok).map((p) => row(pagePath(p), p)), ...services.filter(ok).map((p) => row(`/${p.slug}/`, p)),
    ...posts.filter(ok).map((p) => row(`/${p.slug}/`, p)), ...areas.filter(ok).map((p) => row(`/service-areas/${p.slug}/`, p)),
  ];
}
