"use client";
import { useEffect, useRef, useState } from "react";
import Stage from "./three/Stage";

/* The hero is a tall section with a fixed view. Scrolling through it opens the heater and runs it. */
export default function HeroStory({ children, steps, enabled }: { children: React.ReactNode; steps: { title: string; text: string }[]; enabled: boolean }) {
  const wrap = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const [at, setAt] = useState(0);
  useEffect(() => {
    let raf = 0;
    const read = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
      const r = wrap.current!.getBoundingClientRect();
      const view = (wrap.current!.firstElementChild as HTMLElement).offsetHeight, head = innerHeight - view;
      const p = Math.min(1, Math.max(0, (head - r.top) / Math.max(1, r.height - view)));
      progress.current = p;
      wrap.current!.style.setProperty("--p", p.toFixed(4));
      setAt(p < 0.13 ? 0 : p < 0.42 ? 1 : p < 0.7 ? 2 : 3);
    }); };
    read(); addEventListener("scroll", read, { passive: true }); addEventListener("resize", read);
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", read); removeEventListener("resize", read); };
  }, []);
  return (
    <section className="hero" ref={wrap} data-at={at}>
      <div className="hero-view">
        <div className="hero-stage"><Stage kind="heater" progress={progress} enabled={enabled} eager label="3D model of a tankless water heater that opens as you scroll to show the burner and copper heat exchanger" /></div>
        <div className="hero-copy">
          <div className="hero-panel" data-on={at === 0}>{children}</div>
          {steps.slice(0, 3).map((s, i) => (
            <div className="hero-panel step" data-on={at === i + 1} key={i}>
              <h2>{s.title}</h2><p>{s.text}</p>
            </div>
          ))}
        </div>
        <div className="hero-gauge" aria-hidden="true"><i /></div>
      </div>
    </section>
  );
}
