"use client";
import { useEffect, useRef } from "react";
/* The client's RealWork job map. Only a realworklabs.com address is accepted. */
export default function JobMap({ src }: { src: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let ok = false; try { const u = new URL(src); ok = u.protocol === "https:" && /(^|\.)realworklabs\.com$/.test(u.hostname); } catch { /* not an address */ }
    if (!ok || !box.current) return;
    const out = document.createElement("div"); out.id = "rwl-output"; box.current.append(out);
    const s = document.createElement("script"); s.src = src; s.async = true; document.body.append(s);
    const el = box.current;
    return () => { s.remove(); el.replaceChildren(); };
  }, [src]);
  return <div ref={box} className="jobmap" />;
}
