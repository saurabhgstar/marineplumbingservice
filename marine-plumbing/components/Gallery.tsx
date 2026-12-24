"use client";
import { useEffect, useRef, useState } from "react";
import Photo from "./Photo";

type P = { id: string; image: string; alt: string; category: string };
export default function Gallery({ photos }: { photos: P[] }) {
  const cats = ["All", ...new Set(photos.map((p) => p.category).filter(Boolean))];
  const [cat, setCat] = useState("All");
  const [at, setAt] = useState<number | null>(null);
  const dlg = useRef<HTMLDialogElement>(null);
  const shown = cat === "All" ? photos : photos.filter((p) => p.category === cat);
  const open = at !== null;
  useEffect(() => { open ? dlg.current?.showModal() : dlg.current?.close(); }, [open]);
  const go = (d: number) => setAt((i) => (i === null ? i : (i + d + shown.length) % shown.length));
  const cur = at !== null ? shown[at] : null;
  return (
    <>
      <div className="chips" role="group" aria-label="Filter photos">{cats.map((c) => <button key={c} type="button" aria-pressed={c === cat} onClick={() => setCat(c)}>{c}</button>)}</div>
      <ul className="masonry">{shown.map((p, i) => <li key={p.id}><button type="button" onClick={() => setAt(i)} aria-label={`Enlarge: ${p.alt}`}><Photo src={p.image} alt={p.alt} width={700} height={900} sizes="(max-width: 600px) 50vw, (max-width: 1000px) 33vw, 25vw" /></button></li>)}</ul>
      <dialog ref={dlg} className="lightbox" onClose={() => setAt(null)} aria-label="Photo viewer" onClick={(e) => { if (e.target === dlg.current) setAt(null); }} onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}>
        {cur && <figure><Photo key={cur.id} src={cur.image} alt={cur.alt} width={1200} height={1500} sizes="90vw" /><figcaption>{cur.alt}</figcaption></figure>}
        <div className="lb-nav"><button type="button" onClick={() => go(-1)}>Previous</button><button type="button" onClick={() => go(1)}>Next</button><button type="button" onClick={() => setAt(null)}>Close</button></div>
      </dialog>
    </>
  );
}
