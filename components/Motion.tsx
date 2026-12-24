"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/* One observer for the whole site. Anything with data-in starts its CSS animation when it scrolls into view.
   Content is only hidden once this script is running, so nothing depends on JavaScript to be readable. */
export default function Motion() {
  const path = usePathname();
  useEffect(() => {
    const root = document.documentElement;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" });
    const all = document.querySelectorAll<HTMLElement>("[data-in]:not(.is-in)");
    all.forEach((el) => { if (el.getBoundingClientRect().top < innerHeight * 0.88) el.classList.add("is-in"); io.observe(el); });
    root.classList.add("motion");
    let raf = 0;
    const scroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
      const pipe = document.querySelector<HTMLElement>("[data-pipe]");
      if (pipe) { const r = pipe.getBoundingClientRect(); pipe.style.setProperty("--fill", String(Math.min(1, Math.max(0, (innerHeight * 0.72 - r.top) / r.height)))); }
      root.classList.toggle("scrolled", scrollY > 24);
    }); };
    scroll(); addEventListener("scroll", scroll, { passive: true }); addEventListener("resize", scroll);
    return () => { io.disconnect(); cancelAnimationFrame(raf); removeEventListener("scroll", scroll); removeEventListener("resize", scroll); };
  }, [path]);
  return null;
}
