"use client";
import { useFrame } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export const C = { hot: "#d42a22", cold: "#2478d6", copper: "#c4743f", brass: "#c9a14a", steel: "#aeb8c2", dark: "#2b3644", white: "#f6f8fa", yellow: "#f0bf1f", iron: "#56616c", patina: "#5fa88c" };
export type P3 = [number, number, number];
export type Progress = RefObject<number>;

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ramp = (p: number, a: number, b: number) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t); };

/* A pipe run: straight lengths joined by rounded bends. */
export function runCurve(pts: P3[], bend = 0.25) {
  const v = pts.map((p) => new THREE.Vector3(...p));
  const path = new THREE.CurvePath<THREE.Vector3>();
  let from = v[0];
  for (let i = 1; i < v.length - 1; i++) {
    const a = v[i].clone().sub(v[i - 1]), b = v[i + 1].clone().sub(v[i]);
    const r = Math.min(bend, a.length() / 2, b.length() / 2);
    const p1 = v[i].clone().addScaledVector(a.normalize(), -r), p2 = v[i].clone().addScaledVector(b.normalize(), r);
    if (from.distanceTo(p1) > 1e-4) path.add(new THREE.LineCurve3(from, p1));
    path.add(new THREE.QuadraticBezierCurve3(p1, v[i], p2));
    from = p2;
  }
  path.add(new THREE.LineCurve3(from, v[v.length - 1]));
  return path;
}

let stripe: THREE.CanvasTexture | null = null;
function stripeTexture() {
  if (!stripe) {
    const c = document.createElement("canvas"); c.width = 128; c.height = 4;
    const x = c.getContext("2d")!;
    const g = x.createLinearGradient(0, 0, 128, 0);
    g.addColorStop(0, "#000"); g.addColorStop(0.35, "#000"); g.addColorStop(0.72, "#fff"); g.addColorStop(0.8, "#000"); g.addColorStop(1, "#000");
    x.fillStyle = g; x.fillRect(0, 0, 128, 4);
    stripe = new THREE.CanvasTexture(c);
    stripe.wrapS = stripe.wrapT = THREE.RepeatWrapping;
  }
  const t = stripe.clone(); t.needsUpdate = true; return t;
}

type TubeProps = { pts?: P3[]; curve?: THREE.Curve<THREE.Vector3>; r?: number; bend?: number; color?: string; metal?: boolean; speed?: number; strength?: number; level?: () => number; to?: string; heat?: () => number; glow?: string };
/* A pipe with pulses of water moving through it. `level` fades the pulses; `to` and `heat` warm the far end. */
export function Tube({ pts, curve, r = 0.09, bend, color = C.copper, metal, speed = 0, strength = 0.55, level, to, heat, glow = "#ffffff" }: TubeProps) {
  const { geo, len } = useMemo(() => {
    const c = curve ?? runCurve(pts!, bend);
    const len = c.getLength();
    const geo = new THREE.TubeGeometry(c, Math.max(24, Math.round(len * 22)), r, 14, false);
    if (to) geo.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count * 3).fill(1), 3));
    return { geo, len };
  }, [pts, curve, bend, r, to]);
  const map = useMemo(() => { if (!speed) return null; const t = stripeTexture(); t.repeat.set(Math.max(1, Math.round(len * 1.1)), 1); return t; }, [speed, len]);
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  const last = useRef(-1);
  useEffect(() => () => { geo.dispose(); map?.dispose(); }, [geo, map]);
  const paint = (h: number) => {
    const a = new THREE.Color(color), b = new THREE.Color(to), m = new THREE.Color();
    const uv = geo.attributes.uv, col = geo.attributes.color as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) { m.copy(a).lerp(b, ramp(uv.getX(i), 0.15, 0.85) * h); col.setXYZ(i, m.r, m.g, m.b); }
    col.needsUpdate = true;
  };
  useLayoutEffect(() => { if (to) paint(heat ? heat() : 1); /* eslint-disable-next-line */ }, [geo]);
  useFrame((_, dt) => {
    if (map) map.offset.x -= Math.min(dt, 0.05) * speed;
    if (mat.current && level) mat.current.emissiveIntensity = strength * level();
    if (to && heat) { const h = heat(); if (Math.abs(h - last.current) > 0.02) { last.current = h; paint(h); } }
  });
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial ref={mat} color={to ? "#fff" : color} vertexColors={!!to} metalness={metal ? 0.92 : 0.05} roughness={metal ? 0.28 : 0.38} emissive={map ? glow : "#000"} emissiveMap={map ?? undefined} emissiveIntensity={map ? (level ? 0 : strength) : 0} />
    </mesh>
  );
}

export function RBox({ size, r = 0.08, children, ...p }: { size: P3; r?: number; children?: React.ReactNode; position?: P3; rotation?: P3 }) {
  const geo = useMemo(() => new RoundedBoxGeometry(size[0], size[1], size[2], 5, r), [size[0], size[1], size[2], r]);
  useEffect(() => () => geo.dispose(), [geo]);
  return <mesh geometry={geo} {...p}>{children}</mesh>;
}

export const Metal = ({ color = C.steel, rough = 0.3 }: { color?: string; rough?: number }) => <meshStandardMaterial color={color} metalness={0.92} roughness={rough} />;
export const Matte = ({ color = C.white, rough = 0.45 }: { color?: string; rough?: number }) => <meshStandardMaterial color={color} metalness={0.02} roughness={rough} />;

/* Hexagonal fitting along the given axis. */
export function Nut({ at, r = 0.16, h = 0.16, axis = "y", color = C.brass }: { at: P3; r?: number; h?: number; axis?: "x" | "y" | "z"; color?: string }) {
  return <mesh position={at} rotation={axis === "x" ? [0, 0, Math.PI / 2] : axis === "z" ? [Math.PI / 2, 0, 0] : [0, 0, 0]}><cylinderGeometry args={[r, r, h, 6]} /><Metal color={color} /></mesh>;
}

export function Valve({ at, color, open = true }: { at: P3; color: string; open?: boolean }) {
  return (
    <group position={at}>
      <mesh><cylinderGeometry args={[0.15, 0.15, 0.3, 18]} /><Metal color={C.brass} /></mesh>
      <Nut at={[0, 0.19, 0]} r={0.17} h={0.1} /><Nut at={[0, -0.19, 0]} r={0.17} h={0.1} />
      <mesh position={[0, 0, 0.17]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.05, 0.05, 0.16, 12]} /><Metal color={C.brass} /></mesh>
      <group position={[0, 0, 0.27]} rotation={[0, 0, open ? 0 : Math.PI / 2]}><RBox size={[0.13, 0.46, 0.05]} r={0.024} position={[0, -0.13, 0]}><Matte color={color} /></RBox></group>
    </group>
  );
}

/* Flames that flicker. `level` runs from 0 (out) to 1. */
export function Flames({ at, size = 0.16, height = 0.5, level, blue = true }: { at: P3[]; size?: number; height?: number; level: () => number; blue?: boolean }) {
  const outer = useRef<THREE.InstancedMesh>(null), inner = useRef<THREE.InstancedMesh>(null);
  const o = useMemo(() => new THREE.Object3D(), []);
  const cone = useMemo(() => { const g = new THREE.ConeGeometry(1, 1, 12, 1, true); g.translate(0, 0.5, 0); return g; }, []);
  useFrame(({ clock }) => {
    const l = level(), t = clock.elapsedTime;
    [outer.current, inner.current].forEach((m, k) => {
      if (!m) return;
      m.visible = l > 0.02;
      at.forEach((p, i) => {
        const f = 0.82 + 0.18 * Math.sin(t * 13 + i * 2.1) * Math.sin(t * 7.3 + i);
        o.position.set(...p); o.scale.set(size * (k ? 0.5 : 1), height * l * f * (k ? 0.55 : 1), size * (k ? 0.5 : 1)); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
      });
      m.instanceMatrix.needsUpdate = true;
    });
  });
  return (
    <>
      <instancedMesh ref={outer} args={[cone, undefined, at.length]} frustumCulled={false}><meshBasicMaterial color={blue ? "#3f8dff" : "#ff8a1f"} transparent opacity={0.6} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} /></instancedMesh>
      <instancedMesh ref={inner} args={[cone, undefined, at.length]} frustumCulled={false}><meshBasicMaterial color={blue ? "#c9e4ff" : "#ffe08a"} transparent opacity={0.9} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} /></instancedMesh>
    </>
  );
}

/* Water thrown from a point, falling under gravity. */
export function Spray({ from, dir, n = 90, spread = 0.35, power = 2.2, size = 0.035 }: { from: P3; dir: P3; n?: number; spread?: number; power?: number; size?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const o = useMemo(() => new THREE.Object3D(), []);
  const drops = useMemo(() => Array.from({ length: n }, (_, i) => {
    const k = (j: number) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
    return { t: (i / n) * 1.3, v: [dir[0] * power + k(1) * spread, dir[1] * power + k(2) * spread, dir[2] * power + k(3) * spread] as P3, s: 0.6 + (k(4) + 1) * 0.4 };
  }), [n, power, spread, dir[0], dir[1], dir[2]]);
  useFrame(({ clock }) => {
    const m = ref.current; if (!m) return;
    drops.forEach((d, i) => {
      const t = (clock.elapsedTime + d.t) % 1.3;
      o.position.set(from[0] + d.v[0] * t, from[1] + d.v[1] * t - 2.6 * t * t, from[2] + d.v[2] * t);
      o.scale.setScalar(size * d.s * (1 - t * 0.35)); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[undefined, undefined, n]} frustumCulled={false}><sphereGeometry args={[1, 8, 8]} /><meshStandardMaterial color="#8cc6ff" emissive="#3f93e6" emissiveIntensity={0.35} roughness={0.08} metalness={0.1} /></instancedMesh>;
}

/* A texture drawn on a canvas, redrawn when `value()` changes. */
export function useCanvas(w: number, h: number, draw: (x: CanvasRenderingContext2D, v: number) => void, value?: () => number) {
  const s = useMemo(() => { const c = document.createElement("canvas"); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { x: c.getContext("2d")!, t }; }, [w, h]);
  const last = useRef<number | null>(null);
  const tick = () => { const v = value ? value() : 0; if (v !== last.current) { last.current = v; draw(s.x, v); s.t.needsUpdate = true; } };
  useLayoutEffect(tick);
  useFrame(tick);
  useEffect(() => () => s.t.dispose(), [s]);
  return s.t;
}
