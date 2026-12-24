import type { MetadataRoute } from "next";
import { getSeo } from "@/lib/store";
import { siteUrl } from "@/lib/util";
export const dynamic = "force-dynamic";
export default async function robots(): Promise<MetadataRoute.Robots> {
  const s = await getSeo();
  return s.allowIndexing ? { rules: { userAgent: "*", allow: "/", disallow: ["/admin/", "/api/"] }, sitemap: `${siteUrl()}/sitemap.xml` } : { rules: { userAgent: "*", disallow: "/" } };
}
