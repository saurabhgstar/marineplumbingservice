import Link from "next/link";
import Photo from "./Photo";
import LiveReviews from "./LiveReviews";
import RequestPanel from "./RequestPanel";
import ReviewWall from "./ReviewWall";
import { googleOn } from "@/lib/google";
import { getAreas, getForm, getHome, getLabels, getPages, getReviews, getSite } from "@/lib/store";
import type { Faq } from "@/lib/types";
import { pagePath, safeJson, tel } from "@/lib/util";
import Stage from "./three/Stage";
import type { SceneKind } from "@/lib/types";

export const Ld = ({ data }: { data: object }) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson(data) }} />;

export function Crumbs({ items }: { items: [string, string][] }) {
  return <nav className="crumbs" aria-label="Breadcrumb"><ol>{items.map(([n, h], i) => <li key={h}>{i < items.length - 1 ? <Link href={h}>{n}</Link> : <span aria-current="page">{n}</span>}</li>)}</ol></nav>;
}

export function PageHead({ title, intro, crumbs, scene, enabled = true, children }: { title: string; intro?: string; crumbs: [string, string][]; scene?: SceneKind; enabled?: boolean; children?: React.ReactNode }) {
  return (
    <div className={`phead ${scene ? "with-stage" : ""}`}><div className="wrap">
      <div className="phead-copy"><Crumbs items={crumbs} /><h1>{title}</h1>{intro && <p className="lead">{intro}</p>}{children}</div>
      {scene && <Stage kind={scene} enabled={enabled} eager label={`3D model: ${title}`} />}
    </div><Water /></div>
  );
}

/* The moving waterline under dark sections. */
export function Water({ flip = false }: { flip?: boolean }) {
  const d = "M0 26C60 6 120 6 180 26S300 46 360 26 480 6 540 26 660 46 720 26 840 6 900 26 1020 46 1080 26 1200 6 1260 26 1380 46 1440 26V60H0Z";
  return <div className={`water ${flip ? "flip" : ""}`} aria-hidden="true">{[0, 1].map((k) => <svg key={k} viewBox="0 0 1440 60" preserveAspectRatio="none"><path d={d} /></svg>)}</div>;
}

export async function Faqs({ faqs, title }: { faqs?: Faq[]; title?: string }) {
  if (!faqs?.length) return null;
  return <div className="faqs"><h2 data-in="wipe">{title ?? (await getLabels()).faqs}</h2><div>{faqs.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div></div>;
}

export async function RequestBlock({ pick, title, text }: { pick?: string; title?: string; text?: string }) {
  const [site, form, areas] = await Promise.all([getSite(), getForm(), getAreas()]);
  return (
    <section className="request" id="request">
      <RequestPanel form={{ topics: form.topics.filter((t) => t.label), stepOne: form.stepOne || "What do you need help with?", stepTwo: form.stepTwo || "How can we reach you?", moreLabel: form.moreLabel || "Tell us more", button: form.button || "Send request", showAddress: form.showAddress !== false, requireEmail: !!form.requireEmail, doneTitle: form.doneTitle || "Request sent", doneText: form.doneText || "", consent: form.showConsent !== false ? form.consent : "" }} phone={site.phone} tel={tel(site.phone)} pick={pick} enabled={site.enable3d}>
        <h2>{title ?? form.title}</h2>
        <p>{text ?? form.text}</p>
        <a className="big-phone" href={tel(site.phone)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.6 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1z" /></svg>{site.phone}</a>
        {site.hours && <p>{site.hours}</p>}
        <address>{site.street}{site.suite && <>, {site.suite}</>}<br />{site.city}, {site.region} {site.zip}</address>
        <p>We serve {areas.map((a, i) => <span key={a.id}>{i > 0 && (i === areas.length - 1 ? " and " : ", ")}<Link href={`/service-areas/${a.slug}/`}>{a.name}</Link></span>)}.</p>
      </RequestPanel>
    </section>
  );
}

/* Where the reviews come from, in order: Google's own API if the server has a key, then the client's
   Elfsight widget, then the reviews added in the dashboard. */
export async function Reviews({ all = false }: { all?: boolean }) {
  const [site, home, mine] = await Promise.all([getSite(), getHome(), getReviews()]);
  const own = mine.map((r) => ({ id: r.id, author: r.author, rating: Number(r.rating) || 5, text: r.text, date: r.date ?? "", source: r.source ?? "", url: r.url }));
  const title = home.reviewsTitle || "What customers say";
  const link = (n: string) => site.reviewLinks.find((l) => l.label.toLowerCase().includes(n))?.url;
  const google = googleOn(), widget = !google && !!site.elfsightGoogle;
  if (!own.length && !google && !widget) return null;
  return (
    <section className="wall-sec">
      {widget && <div className="wrap">
        <div className="wall-head"><h2 data-in="wipe">{all ? "Reviews on Google" : title}</h2>{link("google") && <p className="wall-act"><a className="link" href={link("google")} target="_blank" rel="noopener">Read all reviews</a></p>}{!all && home.reviewsText && <p className="wall-sub">{home.reviewsText}</p>}</div>
        <LiveReviews id={site.elfsightGoogle!} name="Google" link={link("google")} />
      </div>}
      {(!widget || (all && own.length > 0)) && <ReviewWall own={own} live={google} title={widget ? "More reviews" : all ? "Latest reviews" : title} link={link("google")} />}
      {all && site.elfsightBbb && <div className="wrap" style={{ marginTop: 64 }}><div className="wall-head"><h2 data-in="wipe">{(await getLabels()).bbb}</h2></div><LiveReviews id={site.elfsightBbb} name="BBB" link={link("bbb")} /></div>}
    </section>
  );
}

export async function Offers() {
  const h = await getHome(); const site = await getSite();
  if (!h.showOffer && !h.showDeal) return null;
  return (
    <div className="offers">
      {h.showOffer && <div className="coupon" data-in="rise"><div><h2>{h.offerTitle}</h2><p>{h.offerText}</p><a className="btn light" href={tel(site.phone)}>Call {site.phone}</a></div><p className="terms">{h.offerTerms}</p></div>}
      {h.showDeal && <div className="deal" data-in="rise"><h3>{h.dealTitle}</h3><p className="price"><strong>{h.dealPrice}</strong>{h.dealWas && <> <span>regularly <s>{h.dealWas}</s></span></>}</p><p>{h.dealText}</p><Link className="link" href="/residential-tankless-heater-service/">See what’s included</Link></div>}
    </div>
  );
}

export function Strip({ photos }: { photos: { id: string; image: string; alt: string }[] }) {
  return <ul className="strip" tabIndex={0} aria-label="Photos of recent work">{photos.map((p) => <li key={p.id}><Photo src={p.image} alt={p.alt} width={700} height={900} sizes="(max-width: 700px) 70vw, 360px" /></li>)}</ul>;
}

/* Subpages added in the dashboard, listed on their main page. */
export async function Below({ of }: { of: string }) {
  const kids = (await getPages()).filter((x) => x.parent === of);
  if (!kids.length) return null;
  return <section className="sec"><div className="wrap narrow"><ul className="below">{kids.map((x) => <li key={x.id}><Link href={pagePath(x)}>{x.title}</Link>{x.intro && <p>{x.intro}</p>}</li>)}</ul></div></section>;
}
