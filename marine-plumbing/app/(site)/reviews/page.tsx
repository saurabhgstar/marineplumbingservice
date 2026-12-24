import { Below, Ld, PageHead, RequestBlock, Reviews } from "@/components/blocks";
import { crumbsLd, graph, meta } from "@/lib/seo";
import { getPage } from "@/lib/store";

export const generateMetadata = async () => { const p = await getPage("reviews"); return meta({ path: "/reviews/", title: p?.title ?? "Reviews", description: p?.intro, seo: p?.seo }); };
export default async function ReviewsPage() {
  const p = await getPage("reviews");
  const crumbs: [string, string][] = [["Home", "/"], ["Reviews", "/reviews/"]];
  return (
    <>
      <PageHead title={p?.title ?? "Reviews"} intro={p?.intro} crumbs={crumbs} />
      <Reviews all />
      <Below of="reviews" />
      <RequestBlock /><Ld data={graph(crumbsLd(crumbs))} />
    </>
  );
}
