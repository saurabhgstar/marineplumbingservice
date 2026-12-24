import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import Md from "@/components/Md";
import Photo from "@/components/Photo";
import { Faqs, Ld, PageHead, RequestBlock, Reviews } from "@/components/blocks";
import { crumbsLd, faqLd, graph, meta, postLd, serviceLd } from "@/lib/seo";
import { getLabels, getAreas, getForm, getPages, getPosts, getRedirects, getServices, getSite } from "@/lib/store";
import { topicFor } from "@/lib/topics";
import { longDate, pagePath, tel } from "@/lib/util";

/* Services, articles and simple pages all live at the top level, exactly as they did on the old site. */
type P = { params: Promise<{ slug: string[] }> };
async function resolve(parts: string[]) {
  if (parts.length > 2) return null;
  const path = `/${parts.map(decodeURIComponent).join("/")}/`;
  const page = (await getPages()).find((x) => pagePath(x) === path && x.slug !== "service-areas"); if (page) return { page };
  if (parts.length > 1) return null;
  const slug = decodeURIComponent(parts[0]);
  const service = (await getServices()).find((x) => x.slug === slug); if (service) return { service };
  const post = (await getPosts()).find((x) => x.slug === slug); if (post) return { post };
  return null;
}
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const r = await resolve((await params).slug);
  if (r?.service) return meta({ path: `/${r.service.slug}/`, title: r.service.title, description: r.service.summary, image: r.service.image, seo: r.service.seo });
  if (r?.post) return meta({ path: `/${r.post.slug}/`, title: r.post.title, description: r.post.excerpt, image: r.post.image, seo: r.post.seo, type: "article", published: r.post.date, modified: r.post.updatedAt });
  if (r?.page) return meta({ path: pagePath(r.page), title: r.page.title, description: r.page.intro, image: r.page.image, seo: r.page.seo });
  return { title: "Page not found", robots: { index: false } };
}
export default async function Any({ params }: P) {
  const parts = (await params).slug;
  const r = await resolve(parts);
  if (!r) {
    const norm = (s: string) => `/${s.replace(/^\/|\/$/g, "").toLowerCase()}`;
    const here = norm(parts.map(decodeURIComponent).join("/"));
    const hit = (await getRedirects()).find((x) => norm(x.from ?? "") === here);
    if (hit?.to && norm(hit.to) !== here) permanentRedirect(hit.to);
    notFound();
  }
  const site = await getSite();
  if (r.service) {
    const s = r.service;
    const [areas, services] = await Promise.all([getAreas(), getServices()]);
    const crumbs: [string, string][] = [["Home", "/"], ["Services", "/services/"], [s.title, `/${s.slug}/`]];
    return (
      <>
        <PageHead title={s.title} intro={s.summary} crumbs={crumbs} scene={s.scene} enabled={site.enable3d}>
          {s.price && <p className="price"><strong>{s.price}</strong>{s.priceWas && <> <span>regularly <s>{s.priceWas}</s></span></>}</p>}
          <div className="actions"><a className="btn big" href="#request">Request service</a><a className="btn big ghost" href={tel(site.phone)}>Call {site.phone}</a></div>
        </PageHead>
        <section className="sec"><div className="wrap split">
          <div><Md>{s.body}</Md><Faqs faqs={s.faqs} /></div>
          <aside className="side">
            {!!s.points?.length && <><h2>{(await getLabels()).points}</h2><ul className="ticks">{s.points.map((x) => <li key={x}>{x}</li>)}</ul></>}
            {s.priceNote && <p>{s.priceNote}</p>}
            {s.image && <div data-in="open"><Photo src={s.image} alt={s.imageAlt ?? s.title} width={700} height={900} sizes="(max-width: 900px) 100vw, 380px" /></div>}
            <h2>{(await getLabels()).others}</h2><ul>{services.filter((x) => x.id !== s.id).map((x) => <li key={x.id}><Link href={`/${x.slug}/`}>{x.title}</Link></li>)}</ul>
          </aside>
        </div></section>
        <Reviews />
        <RequestBlock pick={topicFor((await getForm()).topics, s.scene)} />
        <Ld data={graph(crumbsLd(crumbs), serviceLd(s, areas), faqLd(s.faqs))} />
      </>
    );
  }
  if (r.post) {
    const p = r.post;
    const more = (await getPosts()).filter((x) => x.id !== p.id).slice(0, 4);
    const crumbs: [string, string][] = [["Home", "/"], ["Advice", "/blog/"], [p.title, `/${p.slug}/`]];
    return (
      <>
        <PageHead title={p.title} intro={p.excerpt} crumbs={crumbs}><p className="role">By {p.author}, <time dateTime={p.date}>{longDate(p.date)}</time></p></PageHead>
        <section className="sec"><div className="wrap split">
          <article>{p.image && <div className="cover" data-in="open"><Photo src={p.image} alt={p.imageAlt ?? ""} width={1100} height={730} sizes="(max-width: 900px) 100vw, 760px" priority /></div>}<Md>{p.body}</Md><Faqs faqs={p.faqs} /></article>
          {!!more.length && <aside className="side"><h2>{(await getLabels()).next}</h2><ul>{more.map((x) => <li key={x.id}><Link href={`/${x.slug}/`}>{x.title}</Link></li>)}</ul></aside>}
        </div></section>
        <RequestBlock /><Ld data={graph(crumbsLd(crumbs), postLd(p), faqLd(p.faqs))} />
      </>
    );
  }
  const p = r.page!;
  const up = p.parent ? (await getPages()).find((x) => x.slug === p.parent) : null;
  const below = (await getPages()).filter((x) => x.parent === p.slug);
  const crumbs: [string, string][] = [["Home", "/"], ...(up ? [[up.menuLabel || up.title, pagePath(up)] as [string, string]] : []), [p.title, pagePath(p)]];
  return <><PageHead title={p.title} intro={p.intro} crumbs={crumbs} /><section className="sec"><div className="wrap narrow">{p.image && <Photo src={p.image} alt="" width={1100} height={730} />}<Md>{p.body}</Md>{!!below.length && <ul className="below">{below.map((x) => <li key={x.id}><Link href={pagePath(x)}>{x.title}</Link>{x.intro && <p>{x.intro}</p>}</li>)}</ul>}</div></section><Ld data={graph(crumbsLd(crumbs))} /></>;
}
