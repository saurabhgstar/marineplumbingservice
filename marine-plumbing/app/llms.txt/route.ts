import { getAreas, getPosts, getSeo, getServices, getSite } from "@/lib/store";
import { abs } from "@/lib/util";
export async function GET() {
  const [s, seo, sv, ps, ar] = await Promise.all([getSite(), getSeo(), getServices(), getPosts(), getAreas()]);
  return new Response([`# ${s.name}`, "", `> ${seo.description}`, "", `Phone: ${s.phone}`, `Address: ${s.street}, ${s.suite ?? ""}, ${s.city}, ${s.region} ${s.zip}`, "",
    "## Services", ...sv.map((x) => `- [${x.title}](${abs(`/${x.slug}/`)}): ${x.summary}`), "", "## Service areas", ...ar.map((x) => `- [${x.name}](${abs(`/service-areas/${x.slug}/`)})`), "", "## Advice", ...ps.map((x) => `- [${x.title}](${abs(`/${x.slug}/`)}): ${x.excerpt}`), ""].join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
