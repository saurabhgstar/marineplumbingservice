"use client";
import { useEffect, useState } from "react";

/* Slowly scrolls a row sideways and turns round at each end. It stops while someone is pointing at it,
   touching it or using the keyboard in it, when it's off screen, and for people who prefer less motion. */
export function useAutoScroll(getRow: () => HTMLElement | null, key: unknown, onEnd?: () => void) {
  const [on, setOn] = useState(true);
  const [moving, setMoving] = useState(false);
  useEffect(() => {
    const row = getRow();
    if (!row || matchMedia("(prefers-reduced-motion: reduce)").matches) { setMoving(false); return; }
    setMoving(true);
    let raf = 0, dir = 1, x = row.scrollLeft, held = false, seen = false, last = 0, wait = 0;
    const hold = () => { held = true; clearTimeout(wait); }, free = () => { clearTimeout(wait); wait = window.setTimeout(() => { held = false; x = row.scrollLeft; }, 1200); };
    const evs: [string, () => void][] = [["pointerenter", hold], ["pointerleave", free], ["focusin", hold], ["focusout", free], ["touchstart", hold], ["touchend", free], ["wheel", () => { hold(); free(); }]];
    evs.forEach(([e, f]) => row.addEventListener(e, f, { passive: true }));
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }); io.observe(row);
    const step = (t: number) => {
      const dt = Math.min(50, t - last); last = t;
      const max = row.scrollWidth - row.clientWidth;
      if (on && seen && !held && max > 4) {
        x += dir * dt * 0.035;
        if (x >= max) { x = max; dir = -1; onEnd?.(); } else if (x <= 0) { x = 0; dir = 1; }
        row.scrollLeft = x;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); clearTimeout(wait); io.disconnect(); evs.forEach(([e, f]) => row.removeEventListener(e, f)); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, on]);
  return { on, moving, toggle: () => setOn((v) => !v) };
}
