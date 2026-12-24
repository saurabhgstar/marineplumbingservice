"use client";
import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import type { SceneKind } from "@/lib/types";

const Canvas3D = dynamic(() => import("./Canvas3D"), { ssr: false });

class Guard extends Component<{ children: ReactNode; onFail: () => void }, { bad: boolean }> {
  state = { bad: false };
  static getDerivedStateFromError() { return { bad: true }; }
  componentDidCatch() { this.props.onFail(); }
  render() { return this.state.bad ? null : this.props.children; }
}

const canRun = () => {
  const c = (navigator as any).connection;
  if (c?.saveData) return false;
  try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; }
};

/* Shows a still picture first, then swaps in the live 3D model once it's near the screen.
   Without WebGL, on data saver, or with 3D switched off in the dashboard, the picture stays. */
export default function Stage({ kind, label, progress, enabled = true, eager = false, className = "" }: { kind: SceneKind; label: string; progress?: RefObject<number>; enabled?: boolean; eager?: boolean; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [load, setLoad] = useState(false);
  const [seen, setSeen] = useState(false);
  const [ready, setReady] = useState(false);
  const [still, setStill] = useState(false);
  const [awake, setAwake] = useState(true);
  useEffect(() => {
    if (!enabled || !canRun()) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setStill(calm.matches);
    sync(); calm.addEventListener("change", sync);
    const vis = () => setAwake(!document.hidden);
    document.addEventListener("visibilitychange", vis);
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { "requestIdleCallback" in window ? requestIdleCallback(() => setLoad(true), { timeout: 1200 }) : setTimeout(() => setLoad(true), 300); near.disconnect(); } }, { rootMargin: "300px" });
    const on = new IntersectionObserver(([e]) => setSeen(e.isIntersecting));
    near.observe(box.current!); on.observe(box.current!);
    return () => { calm.removeEventListener("change", sync); document.removeEventListener("visibilitychange", vis); near.disconnect(); on.disconnect(); };
  }, [enabled]);
  return (
    <div ref={box} className={`stage ${ready ? "is-ready" : ""} ${className}`} role="img" aria-label={label}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="stage-poster" src={`/images/scenes/${kind}.webp`} alt="" width={900} height={900} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} />
      {load && <Guard onFail={() => setReady(false)}><div className="stage-live"><Canvas3D kind={kind} progress={progress} active={seen && awake} still={still} onReady={() => setReady(true)} /></div></Guard>}
    </div>
  );
}
