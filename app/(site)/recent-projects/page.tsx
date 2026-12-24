import Md from "@/components/Md";
import JobMap from "@/components/JobMap";
import Photo from "@/components/Photo";
import { Below, Ld, PageHead, RequestBlock, Strip } from "@/components/blocks";
import { crumbsLd, graph, meta } from "@/lib/seo";
import { getGallery, getPage, getProjects, getSite } from "@/lib/store";
import { longDate } from "@/lib/util";

export const generateMetadata = async () => { const p = await getPage("recent-projects"); return meta({ path: "/recent-projects/", title: p?.title ?? "Recent projects", description: p?.intro, seo: p?.seo }); };
export default async function Projects() {
  const [p, projects, photos, site] = await Promise.all([getPage("recent-projects"), getProjects(), getGallery(), getSite()]);
  const crumbs: [string, string][] = [["Home", "/"], ["Recent projects", "/recent-projects/"]];
  const strip = [...photos].sort((a, b) => Number(b.featured ?? 0) - Number(a.featured ?? 0)).filter((x) => x.category !== "The crew").slice(0, 12);
  return (
    <>
      <PageHead title={p?.title ?? "Recent projects"} intro={p?.intro} crumbs={crumbs} />
      {site.realworkUrl && <section className="sec"><div className="wrap"><JobMap src={site.realworkUrl} /></div></section>}
      {projects.length ? <section className="sec"><div className="wrap projects">{projects.map((x) => (
        <article key={x.id}><div className="project-photos">{(x.images ?? []).map((src, i) => <Photo key={src} src={src} alt={`${x.title}, photo ${i + 1}`} width={900} height={700} sizes="(max-width: 900px) 100vw, 50vw" />)}</div>
          <div><h2>{x.title}</h2><p className="role">{[x.service, x.place, longDate(x.date)].filter(Boolean).join(", ")}</p><Md>{x.text}</Md></div></article>))}</div></section>
        : <section className="sec work"><Strip photos={strip.map(({ id, image, alt }) => ({ id, image, alt }))} /></section>}
      <Below of="recent-projects" />
      <RequestBlock /><Ld data={graph(crumbsLd(crumbs))} />
    </>
  );
}
