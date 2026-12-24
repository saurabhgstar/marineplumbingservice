"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import RowControls from "./RowControls";
import { useAutoScroll } from "./useAutoScroll";

const SRC = "https://elfsightcdn.com/platform.js";

/* The review cards share one parent. Find it by looking for the element with the most children that each hold a star rating,
   so this doesn't depend on Elfsight's class names. */
function findRow(box: HTMLElement) {
  const stars = [...box.querySelectorAll<HTMLElement>('[aria-label^="Rating"]')];
  const score = new Map<HTMLElement, Set<Element>>();
  for (const s of stars) for (let c: HTMLElement = s; c !== box && c.parentElement; c = c.parentElement) { const p = c.parentElement; if (!score.has(p)) score.set(p, new Set()); score.get(p)!.add(c); }
  let best: HTMLElement | null = null, n = 2;
  for (const [el, kids] of score) if (kids.size > n) { best = el; n = kids.size; }
  return best;
}

export default function LiveReviews({ id, name, link }: { id: string; name: string; link?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLElement | null>(null);
  const [count, setCount] = useState(0);
  const [late, setLate] = useState(false);
  const more = useRef(0);
  const get = useCallback(() => row.current, []);
  useEffect(() => {
    const el = box.current;
    if (!el || !/^[\w-]{20,60}$/.test(id)) { setLate(true); return; }
    // Added by hand so React never touches what the widget draws inside.
    const w = document.createElement("div");
    w.className = `elfsight-app-${id}`; w.setAttribute("data-elfsight-app-lazy", "");
    el.append(w);
    if (!document.querySelector(`script[src="${SRC}"]`)) { const s = document.createElement("script"); s.src = SRC; s.async = true; document.head.append(s); }
    const scan = () => {
      const r = findRow(el); if (!r) return;
      if (r !== row.current) { row.current?.classList.remove("rv-live"); row.current = r; }
      if (!r.classList.contains("rv-live")) r.classList.add("rv-live");
      setCount(r.children.length); setLate(false);
    };
    let t = 0;
    const mo = new MutationObserver(() => { clearTimeout(t); t = window.setTimeout(scan, 120); });
    mo.observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    // The widget waits until it's near the screen, so only start the clock then.
    let slow = 0;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); slow = window.setTimeout(() => { if (!row.current) setLate(true); }, 9000); } });
    io.observe(el);
    return () => { mo.disconnect(); io.disconnect(); clearTimeout(t); clearTimeout(slow); row.current = null; el.replaceChildren(); };
  }, [id]);
  // At the end of the row, ask the widget for the next few reviews. Twice is plenty.
  const end = () => { if (more.current++ < 2) [...(box.current?.querySelectorAll("button") ?? [])].find((b) => /load more/i.test(b.textContent ?? ""))?.click(); };
  const s = useAutoScroll(get, count, end);
  return (
    <div className={`live ${count ? "is-on" : ""}`}>
      {!count && !late && <div className="rv-wait" aria-hidden="true">{[0, 1, 2].map((k) => <i key={k} />)}</div>}
      <div ref={box} />
      {late && !count && <p className="rv-late">The {name} reviews didn’t load here. {link && <a href={link} target="_blank" rel="noopener">Read them on {name}</a>}</p>}
      {count > 0 && <RowControls getRow={get} {...s} />}
    </div>
  );
}
