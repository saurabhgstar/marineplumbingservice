import Gallery from "@/components/Gallery";
import { Below, Ld, PageHead, RequestBlock } from "@/components/blocks";
import { crumbsLd, graph, meta } from "@/lib/seo";
import { getGallery, getPage } from "@/lib/store";

export const generateMetadata = async () => { const p = await getPage("gallery"); return meta({ path: "/gallery/", title: p?.title ?? "Gallery", description: p?.intro, seo: p?.seo }); };
export default async function GalleryPage() {
  const [p, photos] = await Promise.all([getPage("gallery"), getGallery()]);
  const crumbs: [string, string][] = [["Home", "/"], ["Gallery", "/gallery/"]];
  return (
    <>
      <PageHead title={p?.title ?? "Gallery"} intro={p?.intro} crumbs={crumbs} />
      <section className="sec"><div className="wrap"><Gallery photos={photos.map(({ id, image, alt, category }) => ({ id, image, alt, category }))} /></div></section>
      <Below of="gallery" />
      <RequestBlock /><Ld data={graph(crumbsLd(crumbs))} />
    </>
  );
}
