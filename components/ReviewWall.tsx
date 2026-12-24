"use client";
import { useEffect, useRef, useState } from "react";
import type { Card } from "@/lib/google";

const when = (d: string) => (d ? new Date(d.length > 10 ? d : `${d}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }) : "");
const Stars = ({ n }: { n: number }) => <span className="stars5" role="img" aria-label={`${n} out of 5 stars`}><i style={{ width: `${(n / 5) * 100}%` }} /></span>;

function Review({ r }: { r: Card }) {
  const [bad, setBad] = useState(false);
  const face = r.photo && !bad
    ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={r.photo} alt="" width={44} height={44} referrerPolicy="no-referrer" loading="lazy" onError={() => setBad(true)} />
    : <span className="face" aria-hidden="true">{r.author.slice(0, 1).toUpperCase()}</span>;
  return (
    <article className="rv">
      <Stars n={r.rating} />
      <blockquote>{r.text}</blockquote>
      <footer>{face}<p><b>{r.authorUrl ? <a href={r.authorUrl} target="_blank" rel="noopener">{r.author}</a> : r.author}</b><span>{when(r.date)}{r.source && <>{r.date && ", "}{r.url ? <a href={r.url} target="_blank" rel="noopener">{r.source}</a> : r.source}</>}</span></p></footer>
    </article>
  );
}

/* Newest reviews first, drifting past in a loop. Hover, focus or the button stops it;
   people who prefer less motion get a row they can scroll themselves. */
export default function ReviewWall({ own, live, title, link }: { own: Card[]; live: boolean; title: string; link?: string }) {
  const [g, setG] = useState<{ rating: number; count: number; url: string; reviews: Card[] } | null>(null);
  const [paused, setPaused] = useState(false);
  const [seen, setSeen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!box.current) return;
    let asked = false;
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting && live && !asked) { asked = true; fetch("/api/reviews/").then((r) => (r.ok ? r.json() : null)).then((j) => j?.reviews?.length && setG(j)).catch(() => {}); near.disconnect(); } }, { rootMargin: "500px" });
    const on = new IntersectionObserver(([e]) => setSeen(e.isIntersecting));
    near.observe(box.current); on.observe(box.current);
    return () => { near.disconnect(); on.disconnect(); };
  }, [live]);
  const all = [...(g?.reviews ?? []), ...own].sort((a, b) => b.date.localeCompare(a.date));
  if (!all.length && !live) return null;
  const loop = all.length > 0 ? Array.from({ length: Math.max(1, Math.ceil(5 / all.length)) }, () => all).flat() : [];
  const url = g?.url || link;
  return (
    <div className={`wall ${all.length ? "" : "wall-wait"}`} ref={box}>
      <div className="wrap wall-head">
        <h2>{title}</h2>
        {!!g?.rating && <p className="wall-score"><strong>{g.rating.toFixed(1)}</strong><span><Stars n={g.rating} />{g.count.toLocaleString("en-US")} reviews on Google Maps</span></p>}
        <p className="wall-act">{url && <a className="link" href={url} target="_blank" rel="noopener">Read all reviews</a>}{!!all.length && <button type="button" onClick={() => setPaused(!paused)} aria-pressed={paused}><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">{paused ? <path d="M4 2v12l10-6z" /> : <path d="M3 2h4v12H3zM9 2h4v12H9z" />}</svg>{paused ? "Play" : "Pause"}</button>}</p>
      </div>
      {!!all.length && (
        <div className="wall-view" tabIndex={0} role="region" aria-label="Customer reviews, newest first">
          <div className="wall-track" data-run={seen && !paused} style={{ "--t": `${loop.length * 9}s` } as React.CSSProperties}>
            <ul>{loop.map((r, i) => <li key={i} aria-hidden={i >= all.length || undefined} inert={i >= all.length}><Review r={r} /></li>)}</ul>
            <ul aria-hidden="true" inert>{loop.map((r, i) => <li key={i}><Review r={r} /></li>)}</ul>
          </div>
        </div>
      )}
    </div>
  );
}
