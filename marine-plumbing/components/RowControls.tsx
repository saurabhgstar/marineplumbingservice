"use client";
/* Previous, next and pause for a scrolling row. */
export default function RowControls({ getRow, on, moving, toggle }: { getRow: () => HTMLElement | null; on: boolean; moving: boolean; toggle: () => void }) {
  const go = (d: number) => { const r = getRow(); if (r) r.scrollBy({ left: d * Math.max(300, r.clientWidth * 0.8), behavior: "smooth" }); };
  return (
    <div className="rowctl">
      <button type="button" onClick={() => go(-1)} aria-label="Previous reviews"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg></button>
      <button type="button" onClick={() => go(1)} aria-label="More reviews"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg></button>
      {moving && <button type="button" className="rowctl-p" onClick={toggle}>{on ? "Pause" : "Play"}</button>}
    </div>
  );
}
