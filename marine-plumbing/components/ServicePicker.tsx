"use client";
import Link from "next/link";
import { useState } from "react";
import type { SceneKind } from "@/lib/types";
import Stage from "./three/Stage";

type S = { slug: string; title: string; symptom: string; summary: string; scene: SceneKind; price?: string };
export default function ServicePicker({ services, enabled }: { services: S[]; enabled: boolean }) {
  const [i, setI] = useState(Math.min(2, services.length - 1));
  const s = services[i];
  if (!s) return null;
  return (
    <div className="picker">
      <div className="picker-list">
        {services.map((x, k) => (
          <div className={`pick ${k === i ? "on" : ""}`} key={x.slug}>
            <button type="button" aria-expanded={k === i} aria-controls={`pick-${x.slug}`} onClick={() => setI(k)}><span>{x.symptom}</span></button>
            <div className="pick-body" id={`pick-${x.slug}`} inert={k !== i}><div>
              <p>{x.summary}</p>
              <Link href={`/${x.slug}/`} className="link">{x.title}</Link>
            </div></div>
          </div>
        ))}
      </div>
      <div className="picker-stage"><Stage kind={s.scene} enabled={enabled} label={`3D model: ${s.title}`} /></div>
    </div>
  );
}
