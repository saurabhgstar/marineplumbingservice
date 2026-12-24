import Md from "@/components/Md";
import Photo from "@/components/Photo";
import { Below, Ld, PageHead, RequestBlock, Reviews } from "@/components/blocks";
import { crumbsLd, graph, meta } from "@/lib/seo";
import { getLabels, getGallery, getPage, getSite, getTeam } from "@/lib/store";

export const generateMetadata = async () => { const p = await getPage("about-us"); return meta({ path: "/about-us/", title: p?.title ?? "About us", description: p?.intro, image: p?.image, seo: p?.seo }); };
export default async function About() {
  const [p, team, site, photos] = await Promise.all([getPage("about-us"), getTeam(), getSite(), getGallery()]);
  const crumbs: [string, string][] = [["Home", "/"], ["About us", "/about-us/"]];
  const lead = team.filter((m) => m.bio), rest = team.filter((m) => !m.bio);
  const crew = photos.filter((x) => x.category === "The crew" && x.image !== p?.image);
  return (
    <>
      <PageHead title={p?.title ?? "About us"} intro={p?.intro} crumbs={crumbs} />
      <section className="sec"><div className="wrap about">
        <div><Md>{p?.body}</Md>{site.jingle && <figure className="jingle"><figcaption>{(await getLabels()).jingle}</figcaption><audio controls preload="none" src={site.jingle} /></figure>}</div>
        {p?.image && <div data-in="open"><Photo src={p.image} alt="The Marine Plumbing crew" width={1115} height={741} sizes="(max-width: 900px) 100vw, 50vw" /></div>}
      </div></section>
      <section className="sec ice"><div className="wrap">
        <h2 data-in="wipe">{(await getLabels()).crew}</h2>
        <ul className="team">{lead.map((m) => <li key={m.id} data-in="rise">{m.image && <Photo src={m.image} alt={m.name} width={687} height={919} sizes="(max-width: 700px) 100vw, 260px" />}<div><h3>{m.name}</h3><p className="role">{m.role}</p><p>{m.bio}</p></div></li>)}</ul>
        {!!rest.length && <ul className="names">{rest.map((m) => <li key={m.id}>{m.image && <Photo src={m.image} alt="" width={160} height={160} sizes="80px" />}<span>{m.name}</span></li>)}</ul>}
        {!!crew.length && <ul className="crewgrid">{crew.map((x) => <li key={x.id}><Photo src={x.image} alt={x.alt} width={600} height={600} sizes="(max-width: 700px) 50vw, 25vw" /></li>)}</ul>}
      </div></section>
      <Reviews />
      <Below of="about-us" />
      <RequestBlock />
      <Ld data={graph(crumbsLd(crumbs))} />
    </>
  );
}
