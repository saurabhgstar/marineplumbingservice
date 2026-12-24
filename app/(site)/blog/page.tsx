import Link from "next/link";
import Photo from "@/components/Photo";
import { Below, Ld, PageHead, RequestBlock } from "@/components/blocks";
import { crumbsLd, graph, meta } from "@/lib/seo";
import { getPage, getPosts } from "@/lib/store";
import { longDate } from "@/lib/util";

export const generateMetadata = async () => { const p = await getPage("blog"); return meta({ path: "/blog/", title: p?.title ?? "Advice", description: p?.intro, seo: p?.seo }); };
export default async function Blog({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const { topic } = await searchParams;
  const [p, all] = await Promise.all([getPage("blog"), getPosts()]);
  const topics = [...new Set(all.map((x) => x.category).filter(Boolean))];
  const posts = topic && topics.includes(topic) ? all.filter((x) => x.category === topic) : all;
  const crumbs: [string, string][] = [["Home", "/"], ["Advice", "/blog/"]];
  return (
    <>
      <PageHead title={p?.title ?? "Advice"} intro={p?.intro} crumbs={crumbs} />
      {topics.length > 1 && <div className="wrap"><nav className="chips topics-nav" aria-label="Article topics"><Link href="/blog/" aria-current={posts === all ? "page" : undefined}>All</Link>{topics.map((t) => <Link key={t} href={`/blog/?topic=${encodeURIComponent(t)}`} aria-current={t === topic ? "page" : undefined}>{t}</Link>)}</nav></div>}
      <section className="sec"><div className="wrap posts">
        {!posts.length && <p>No articles yet.</p>}
        {posts.map((x) => <article key={x.id}>{x.image && <Photo src={x.image} alt={x.imageAlt ?? ""} width={900} height={600} sizes="(max-width: 800px) 100vw, 45vw" />}<div><h2><Link href={`/${x.slug}/`}>{x.title}</Link></h2><p>{x.excerpt}</p><p className="role"><time dateTime={x.date}>{longDate(x.date)}</time></p></div></article>)}
      </div></section>
      <Below of="blog" />
      <RequestBlock /><Ld data={graph(crumbsLd(crumbs))} />
    </>
  );
}
