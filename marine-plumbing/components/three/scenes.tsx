"use client";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { SceneKind } from "@/lib/types";
import { C, clamp, Flames, Matte, Metal, Nut, ramp, RBox, runCurve, Spray, Tube, useCanvas, Valve, type P3, type Progress } from "./parts";

const PI = Math.PI;

/* ---------- Tankless heater ---------- */

function Fan({ at, on }: { at: P3; on: () => number }) {
  const blades = useRef<THREE.Group>(null);
  useFrame((_, dt) => { if (blades.current) blades.current.rotation.z -= Math.min(dt, 0.05) * (0.6 + 12 * on()); });
  return (
    <group position={at}>
      <mesh rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.44, 0.44, 0.24, 36]} /><Matte color={C.dark} /></mesh>
      <mesh position={[0, 0, 0.13]}><torusGeometry args={[0.42, 0.035, 10, 40]} /><Metal /></mesh>
      <group ref={blades} position={[0, 0, 0.14]}>
        {Array.from({ length: 9 }, (_, i) => <group key={i} rotation={[0, 0, (i / 9) * PI * 2]}><mesh position={[0.22, 0, 0]} rotation={[0.6, 0, 0.25]}><boxGeometry args={[0.28, 0.12, 0.015]} /><Metal /></mesh></group>)}
        <mesh rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.1, 0.1, 0.1, 20]} /><Metal color={C.brass} /></mesh>
      </group>
    </group>
  );
}

const coil = (() => {
  const pts: P3[] = [[-0.86, -1.95, 0.2], [-0.86, 0.45, 0.2], [-0.86, 0.45, 0.32]];
  for (let i = 0; i < 5; i++) { const y = 0.45 + i * 0.2; const l: P3 = [-0.72, y, 0.36], r: P3 = [0.72, y, 0.36]; pts.push(...(i % 2 ? [r, l] : [l, r])); }
  pts.push([0.86, 1.25, 0.32], [0.86, 1.25, 0.2], [0.86, -1.95, 0.2]);
  return runCurve(pts, 0.1);
})();
const burners: P3[] = Array.from({ length: 18 }, (_, i) => [-0.62 + (i % 9) * 0.155, -0.32, i < 9 ? 0.02 : 0.22]);

function HeaterInside({ water, fire }: { water: () => number; fire: () => number }) {
  const glow = useRef<THREE.PointLight>(null);
  useFrame(({ clock }) => { if (glow.current) glow.current.intensity = fire() * (5 + Math.sin(clock.elapsedTime * 11) * 0.7); });
  return (
    <group>
      <mesh position={[0, 0, -0.44]}><boxGeometry args={[2.2, 3.4, 0.06]} /><Metal color="#8794a1" rough={0.42} /></mesh>
      {[-1.08, 1.08].map((x) => <mesh key={x} position={[x, 0, -0.14]}><boxGeometry args={[0.05, 3.4, 0.6]} /><Metal color="#9aa6b2" rough={0.4} /></mesh>)}
      {[-1.68, 1.68].map((y) => <mesh key={y} position={[0, y, -0.14]}><boxGeometry args={[2.2, 0.05, 0.6]} /><Metal color="#9aa6b2" rough={0.4} /></mesh>)}
      {/* heat exchanger */}
      {Array.from({ length: 23 }, (_, i) => <mesh key={i} position={[-0.66 + i * 0.06, 0.85, 0.02]}><boxGeometry args={[0.014, 1.0, 0.52]} /><Metal color={C.copper} rough={0.35} /></mesh>)}
      <Tube curve={coil} r={0.062} color={C.cold} to={C.hot} heat={fire} speed={1.5} level={water} strength={0.5} />
      {/* burner */}
      <RBox size={[1.5, 0.24, 0.5]} r={0.03} position={[0, -0.46, 0.08]}><Metal color="#77838f" rough={0.36} /></RBox>
      <Flames at={burners} size={0.055} height={0.56} level={fire} />
      <pointLight ref={glow} position={[0, -0.05, 0.12]} color="#6fb0ff" distance={2.6} intensity={0} />
      <Fan at={[-0.3, -1.12, 0.02]} on={fire} />
      {/* control board */}
      <group position={[0.44, -1.14, 0.12]}>
        <mesh><boxGeometry args={[0.52, 0.72, 0.03]} /><Matte color="#1f6b4a" /></mesh>
        {[[-0.12, 0.2], [0.1, 0.18], [-0.08, -0.04], [0.13, -0.1], [-0.13, -0.25]].map(([x, y], i) => <mesh key={i} position={[x, y, 0.04]}><boxGeometry args={[0.12, 0.1, 0.05]} /><Matte color={i % 2 ? "#14202e" : "#d8dee5"} /></mesh>)}
      </group>
    </group>
  );
}

function HeaterPipes({ water, hot }: { water: () => number; hot: () => number }) {
  return (
    <group>
      <Tube pts={[[-0.86, -5.4, 0.2], [-0.86, -1.7, 0.2]]} r={0.1} color={C.cold} speed={1.5} level={water} />
      <Tube pts={[[0.86, -1.7, 0.2], [0.86, -5.4, 0.2]]} r={0.1} color={C.hot} speed={1.5} level={hot} />
      <Tube pts={[[0.1, -1.7, 0.1], [0.1, -2.35, 0.1], [0.32, -2.75, 0.1], [0.32, -5.4, 0.1]]} r={0.075} color={C.yellow} bend={0.3} />
      <Nut at={[0.1, -1.82, 0.1]} r={0.15} /><Nut at={[-0.86, -1.8, 0.2]} /><Nut at={[0.86, -1.8, 0.2]} />
      <Valve at={[-0.86, -2.25, 0.2]} color={C.cold} /><Valve at={[0.86, -2.25, 0.2]} color={C.hot} />
      {[-0.42, 0.42].map((x) => <group key={x} position={[x, 1.86, -0.1]}><mesh><cylinderGeometry args={[0.26, 0.26, 0.36, 32]} /><Matte /></mesh><mesh position={[0, 0.62, 0]}><cylinderGeometry args={[0.22, 0.22, 1.1, 32]} /><Matte /></mesh></group>)}
    </group>
  );
}

function Cover({ temp }: { temp: () => number }) {
  const display = useCanvas(256, 128, (x, v) => {
    x.fillStyle = "#0b1520"; x.fillRect(0, 0, 256, 128);
    x.fillStyle = v > 100 ? "#ffb4a8" : "#a9d4ff"; x.font = "700 84px Archivo, Arial, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(`${v}°`, 136, 70);
  }, temp);
  return (
    <group>
      <RBox size={[2.3, 3.5, 0.56]} r={0.16}><meshPhysicalMaterial color="#fbfcfd" roughness={0.26} clearcoat={0.6} clearcoatRoughness={0.2} /></RBox>
      <mesh position={[0, -0.42, 0.283]}><boxGeometry args={[2.06, 0.012, 0.004]} /><Matte color="#c3ccd5" /></mesh>
      <RBox size={[0.74, 0.44, 0.04]} r={0.018} position={[0, -0.86, 0.29]}><Matte color="#0b1520" rough={0.2} /></RBox>
      <mesh position={[0, -0.8, 0.313]}><planeGeometry args={[0.5, 0.25]} /><meshBasicMaterial map={display} toneMapped={false} /></mesh>
      {[-0.16, 0, 0.16].map((x) => <mesh key={x} position={[x, -1.01, 0.313]}><circleGeometry args={[0.026, 16]} /><meshBasicMaterial color="#6f8296" /></mesh>)}
      {Array.from({ length: 7 }, (_, i) => <RBox key={i} size={[0.86, 0.035, 0.02]} r={0.009} position={[0, 1.42 - i * 0.075, 0.28]}><Matte color="#b8c2cc" /></RBox>)}
    </group>
  );
}

/* On the home page `progress` follows the scroll: cover off, water in, burner on, hot water out. */
function Heater({ progress }: { progress?: Progress }) {
  // Without a scroll position to follow, the model opens and closes by itself.
  const clock = useRef(0);
  const p = () => progress?.current ?? clamp((1 - Math.cos((clock.current / 16) * PI * 2)) * 0.62 - 0.1);
  const cover = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    clock.current += Math.min(dt, 0.05);
    const c = cover.current; if (!c) return;
    const a = ramp(p(), 0.06, 0.2), b = ramp(p(), 0.14, 0.32);
    c.position.set(b * 2.75, b * -0.55, 0.4 + a * 1.1 - b * 1.5);
    c.rotation.set(b * -0.12, b * -0.55, 0);
  });
  const water = () => ramp(p(), 0.2, 0.32);
  const fire = () => ramp(p(), 0.46, 0.6);
  return (
    <group>
      <HeaterInside water={water} fire={fire} />
      <HeaterPipes water={water} hot={() => ramp(p(), 0.6, 0.76)} />
      <group ref={cover} position={[0, 0, 0.4]}><Cover temp={() => Math.round(58 + 62 * ramp(p(), 0.5, 0.85))} /></group>
    </group>
  );
}

function Flush() {
  return (
    <group position={[0, 0.5, 0]}>
      <HeaterInside water={() => 1} fire={() => 0} />
      <HeaterPipes water={() => 0} hot={() => 0} />
      <group position={[2.35, -0.6, -0.5]} rotation={[-0.12, -0.6, 0]}><Cover temp={() => 58} /></group>
      <Tube pts={[[-0.86, -2.25, 0.4], [-0.95, -2.35, 1.0], [-1.55, -2.9, 1.3], [-1.75, -3.5, 1.2]]} bend={0.5} r={0.07} color="#e9eef3" speed={1.6} glow="#2f8fff" strength={0.8} />
      <Tube pts={[[0.86, -2.25, 0.4], [0.75, -2.5, 1.2], [-0.5, -2.8, 1.6], [-1.35, -3.5, 1.35]]} bend={0.6} r={0.07} color="#e9eef3" speed={1.6} glow="#b98a4c" strength={0.8} />
      <group position={[-1.5, -3.72, 1.2]}>
        <mesh><cylinderGeometry args={[0.62, 0.5, 0.95, 36, 1, true]} /><meshStandardMaterial color="#e4572e" roughness={0.4} side={THREE.DoubleSide} /></mesh>
        <mesh position={[0, 0.28, 0]} rotation={[-PI / 2, 0, 0]}><circleGeometry args={[0.58, 36]} /><meshStandardMaterial color="#8fc1ea" roughness={0.05} metalness={0.2} /></mesh>
        <mesh position={[0, 0.47, 0]} rotation={[PI / 2, 0, 0]}><torusGeometry args={[0.62, 0.035, 10, 40]} /><Matte color="#c4441f" /></mesh>
      </group>
    </group>
  );
}

/* ---------- PEX manifold ---------- */

function Manifold() {
  const bar = (y: number, z: number, color: string, side: 1 | -1) => (
    <group position={[0, y, z]}>
      <mesh rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.2, 0.2, 3.1, 32]} /><Metal color="#c3ccd4" rough={0.22} /></mesh>
      <group position={[side * 1.95, 0, 0]} rotation={[0, 0, PI / 2]}><Valve at={[0, 0, 0]} color={color} /></group>
      <Tube pts={[[side * 2.1, 0, 0], [side * 2.8, 0, 0], [side * 2.8, 3.6, 0]]} r={0.15} color={color} speed={1.2} bend={0.35} />
      {[-1.2, -0.6, 0, 0.6, 1.2].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <Nut at={[0, -0.27, 0]} r={0.14} h={0.18} />
          <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.13, 0.13, 0.26, 20]} /><Matte color={color} /></mesh>
          <mesh position={[0, 0.17, 0]}><cylinderGeometry args={[0.07, 0.07, 0.12, 16]} /><Metal color={C.brass} /></mesh>
        </group>
      ))}
    </group>
  );
  return (
    <group position={[0, 0.7, 0]}>
      {bar(0.85, -0.2, C.cold, -1)}
      {bar(-0.35, 0.25, C.hot, 1)}
      {[-1.2, -0.6, 0, 0.6, 1.2].map((x, i) => (
        <group key={x}>
          <Tube pts={[[x, 0.5, -0.2], [x, -0.9, -0.25], [x * 1.5 - 0.15, -2.4, -0.2], [x * 1.7 - 0.15, -4.6, -0.2]]} bend={0.7} r={0.085} color={C.cold} speed={1.3 + i * 0.08} />
          <Tube pts={[[x, -0.7, 0.25], [x, -1.3, 0.25], [x * 1.5 + 0.2, -2.6, 0.2], [x * 1.7 + 0.2, -4.6, 0.2]]} bend={0.6} r={0.085} color={C.hot} speed={1.2 + i * 0.08} />
        </group>
      ))}
      {[-1.55, 1.55].map((x) => <RBox key={x} size={[0.12, 2.2, 0.06]} r={0.02} position={[x, 0.25, -0.5]}><Metal /></RBox>)}
    </group>
  );
}

/* ---------- Gas line and burner ---------- */

function Gas() {
  const ring: P3[] = useMemo(() => Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * PI * 2; return [Math.cos(a) * 0.62, 0.17, Math.sin(a) * 0.62] as P3; }), []);
  const flex = useMemo(() => runCurve([[-1.3, -0.35, 0], [-1.3, 0.25, 0.1], [-0.5, 0.45, 0.35], [0.2, -0.55, 0.3], [1.35, -0.55, 0], [1.35, -0.1, 0]], 0.45), []);
  const ribs = useMemo(() => Array.from({ length: 44 }, (_, i) => { const t = i / 43; const g = flex.getTangentAt(t); return { p: flex.getPointAt(t).toArray() as P3, q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), g) }; }), [flex]);
  const iron = (pts: P3[]) => <Tube pts={pts} r={0.15} color={C.iron} metal />;
  const tee = (at: P3) => <group position={at}><mesh><cylinderGeometry args={[0.22, 0.22, 0.46, 24]} /><Metal color="#4b5560" rough={0.5} /></mesh><mesh rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.22, 0.22, 0.46, 24]} /><Metal color="#4b5560" rough={0.5} /></mesh></group>;
  return (
    <group position={[-0.25, 0.25, 0]} rotation={[0.2, 0, 0]}>
      {iron([[-4.4, -1.6, 0], [3.6, -1.6, 0]])}
      {iron([[-1.3, -1.6, 0], [-1.3, -0.5, 0]])}
      {iron([[-1.3, -1.6, 0], [-1.3, -2.4, 0]])}
      <mesh position={[-1.3, -2.45, 0]}><cylinderGeometry args={[0.21, 0.21, 0.24, 24]} /><Metal color="#4b5560" rough={0.5} /></mesh>
      {iron([[1.9, -1.6, 0], [1.9, -4, 0]])}
      {tee([-1.3, -1.6, 0])}{tee([1.9, -1.6, 0])}
      <Valve at={[-1.3, -0.72, 0]} color={C.yellow} />
      <Tube curve={flex} r={0.1} color={C.yellow} />
      {ribs.map((r, i) => <mesh key={i} position={r.p} quaternion={r.q}><torusGeometry args={[0.1, 0.022, 8, 18]} /><Matte color={C.yellow} /></mesh>)}
      <group position={[1.35, 0.45, 0]}>
        <mesh position={[0, -0.42, 0]}><cylinderGeometry args={[0.17, 0.17, 0.4, 24]} /><Metal color={C.brass} /></mesh><RBox size={[3.1, 0.12, 2.6]} r={0.05} position={[0, -0.18, 0]}><meshStandardMaterial color="#3a4653" metalness={0.5} roughness={0.25} /></RBox>
        <mesh><cylinderGeometry args={[0.62, 0.5, 0.26, 48]} /><Metal color="#6c7782" rough={0.35} /></mesh>
        <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.5, 0.56, 0.12, 48]} /><Matte color="#1c232b" rough={0.6} /></mesh>
        <Flames at={ring} size={0.06} height={0.42} level={() => 1} />
        {[0, 1, 2, 3].map((i) => <group key={i} rotation={[0, (i * PI) / 2 + PI / 4, 0]}><RBox size={[0.8, 0.09, 0.1]} r={0.03} position={[0.85, 0.66, 0]}><Matte color="#1c232b" rough={0.7} /></RBox><RBox size={[0.09, 0.86, 0.1]} r={0.03} position={[1.22, 0.28, 0]}><Matte color="#1c232b" rough={0.7} /></RBox></group>)}
        <pointLight position={[0, 0.6, 0.6]} color="#5aa2ff" intensity={4} distance={4} />
      </group>
    </group>
  );
}

/* ---------- Toilet ---------- */

function Toilet() {
  const bowl = useMemo(() => new THREE.LatheGeometry(([[0.34, -1.5], [0.42, -1.48], [0.4, -1.3], [0.33, -1.0], [0.36, -0.7], [0.62, -0.35], [0.86, 0], [0.92, 0.22], [0.9, 0.28], [0.8, 0.28], [0.72, 0.12], [0.5, -0.22], [0.26, -0.42], [0, -0.46]] as [number, number][]).map(([x, y]) => new THREE.Vector2(x, y)), 64), []);
  const swirl = useCanvas(256, 256, (x) => {
    x.fillStyle = "#3f97dd"; x.fillRect(0, 0, 256, 256); x.strokeStyle = "rgba(255,255,255,.75)"; x.lineCap = "round";
    for (let k = 0; k < 4; k++) { x.lineWidth = 7; x.beginPath(); for (let i = 0; i < 60; i++) { const a = i * 0.075 + (k * PI) / 2, r = 14 + i * 1.8; x.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } x.stroke(); }
  });
  const water = useRef<THREE.Mesh>(null), handle = useRef<THREE.Group>(null);
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime % 6, pull = t < 0.6 ? Math.sin((t / 0.6) * PI) : 0, spin = t < 3.6 ? 1 - t / 3.6 : 0;
    if (water.current) { water.current.rotation.z += Math.min(dt, 0.05) * (0.25 + spin * 9); const s = 1 - Math.sin(clamp(t / 3.4) * PI) * 0.35; water.current.scale.set(s, s, 1); water.current.position.y = -0.1 - (1 - s) * 0.4; }
    if (handle.current) handle.current.rotation.z = -pull * 0.7;
  });
  const china = <meshPhysicalMaterial color="#fbfcfd" roughness={0.12} clearcoat={1} clearcoatRoughness={0.08} side={THREE.DoubleSide} />;
  return (
    <group position={[0, -0.1, 0]} rotation={[0.42, -0.6, 0]}>
      <group scale={[0.92, 1, 1.18]}>
        <mesh geometry={bowl}>{china}</mesh>
        <mesh position={[0, 0.33, 0]} rotation={[PI / 2, 0, 0]} scale={[1, 1, 0.6]}><torusGeometry args={[0.8, 0.13, 18, 64]} />{china}</mesh>
        <mesh ref={water} position={[0, -0.1, 0]} rotation={[-PI / 2, 0, 0]}><circleGeometry args={[0.56, 48]} /><meshStandardMaterial map={swirl} roughness={0.08} /></mesh>
      </group>
      <RBox size={[1.05, 0.6, 0.85]} r={0.14} position={[0, -0.08, -0.98]}>{china}</RBox>
      <RBox size={[1.95, 1.5, 0.72]} r={0.16} position={[0, 1.08, -1.32]}>{china}</RBox>
      <RBox size={[2.08, 0.16, 0.84]} r={0.07} position={[0, 1.9, -1.32]}>{china}</RBox>
      <group ref={handle} position={[-0.62, 1.55, -0.94]}><mesh rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.08, 0.08, 0.08, 20]} /><Metal color="#d5dce3" rough={0.12} /></mesh><RBox size={[0.36, 0.08, 0.05]} r={0.024} position={[0.15, 0, 0.05]}><Metal color="#d5dce3" rough={0.12} /></RBox></group>
      <Tube pts={[[0.75, 0.35, -1.5], [0.95, -0.4, -1.5], [0.95, -1.2, -1.6]]} r={0.045} color={C.cold} speed={1.4} />
      <Nut at={[0.95, -1.2, -1.6]} r={0.12} color="#d5dce3" />
    </group>
  );
}

/* ---------- Apartment building ---------- */

function Building() {
  const cells = useMemo(() => Array.from({ length: 9 }, (_, i) => ({ x: (i % 3) - 1, y: Math.floor(i / 3) - 1 })), []);
  return (
    <group rotation={[0.32, -0.6, 0]} position={[0, 0.1, 0]} scale={1.08}>
      <RBox size={[4.6, 0.16, 2.6]} r={0.05} position={[0, -1.98, 0.1]}><Matte color="#b9c7d4" /></RBox>
      {[-1.8, -0.6, 0.6, 1.8].map((y) => <RBox key={y} size={[3.86, 0.1, 1.6]} r={0.03} position={[0, y, 0]}><Matte /></RBox>)}
      {[-1.9, -0.63, 0.63, 1.9].map((x) => <RBox key={x} size={[0.09, 3.7, 1.6]} r={0.03} position={[x, 0, 0]}><Matte /></RBox>)}
      <mesh position={[0, 0, -0.76]}><boxGeometry args={[3.8, 3.6, 0.06]} /><Matte color="#dfe8f0" /></mesh>
      {cells.map(({ x, y }, i) => (
        <group key={i} position={[x * 1.265, y * 1.2, 0]}>
          <mesh position={[0.3, 0.12, -0.72]}><planeGeometry args={[0.42, 0.5]} /><meshBasicMaterial color={i % 2 ? "#ffd98a" : "#9cc9f2"} /></mesh>
          {i % 3 === 1
            ? <group position={[-0.18, -0.4, 0.1]}><RBox size={[0.7, 0.28, 0.4]} r={0.09}><Matte rough={0.15} /></RBox></group>
            : <group position={[-0.2, -0.38, -0.1]}><mesh scale={[1, 0.9, 1.25]}><cylinderGeometry args={[0.17, 0.11, 0.3, 24]} /><Matte rough={0.15} /></mesh><RBox size={[0.36, 0.34, 0.14]} r={0.04} position={[0, 0.22, -0.25]}><Matte rough={0.15} /></RBox></group>}
          <Tube pts={[[-1.265 * (x + 1) - 0.86, -0.08, 0.55 - x * 0.0], [-0.42, -0.08, 0.55], [-0.42, -0.42, 0.3]]} r={0.035} color={C.cold} speed={1.6} bend={0.12} />
        </group>
      ))}
      <Tube pts={[[-3.4, -1.7, 0.55], [-2.12, -1.7, 0.55], [-2.12, 1.15, 0.55]]} r={0.075} color={C.cold} speed={1.5} />
      <group position={[-2.85, -1.7, 0.55]}><mesh rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.26, 0.26, 0.3, 32]} /><Metal color={C.brass} /></mesh><mesh position={[0, 0, 0.16]}><circleGeometry args={[0.2, 32]} /><Matte /></mesh></group>
      <RBox size={[4.05, 0.16, 1.8]} r={0.05} position={[0, 1.92, 0]}><Matte color={C.hot} /></RBox>
    </group>
  );
}

/* ---------- Leaks, corrosion, pressure ---------- */

const patches: [P3, number][] = [[[-0.5, 0.2, 0.28], 0.17], [[-0.2, 0.05, 0.36], 0.2], [[0.12, 0.22, 0.3], 0.14], [[-0.75, -0.02, 0.36], 0.1], [[0.35, -0.08, 0.36], 0.12]];
function Pinhole() {
  return (
    <group rotation={[0.1, -0.35, 0.05]} position={[-0.4, 0.35, 0]}>
      <Tube pts={[[-5, 0, 0], [1.9, 0, 0], [1.9, 5, 0]]} r={0.36} bend={0.5} color={C.copper} metal />
      <mesh position={[1.25, 0, 0]} rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.41, 0.41, 0.3, 36]} /><Metal color="#d0834d" /></mesh>
      <mesh position={[1.9, 0.65, 0]}><cylinderGeometry args={[0.41, 0.41, 0.3, 36]} /><Metal color="#d0834d" /></mesh>
      {patches.map(([p, s], i) => <mesh key={i} position={p} scale={[s * 1.5, s, 0.03]}><sphereGeometry args={[1, 20, 14]} /><Matte color={i % 2 ? C.patina : "#79bfa3"} rough={0.95} /></mesh>)}
      <mesh position={[-0.2, 0.06, 0.385]}><sphereGeometry args={[0.035, 16, 12]} /><Matte color="#0d2b22" /></mesh>
      <Spray from={[-0.2, 0.06, 0.4]} dir={[-0.32, 0.72, 0.66]} />
      <Spray from={[-0.2, -0.3, 0.3]} dir={[0, -0.2, 0.05]} n={14} spread={0.1} power={0.4} size={0.055} />
    </group>
  );
}

function Corrosion() {
  const e = useRef<THREE.InstancedMesh>(null);
  const o = useMemo(() => new THREE.Object3D(), []);
  const N = 34;
  useFrame(({ clock }) => {
    if (!e.current) return;
    for (let i = 0; i < N; i++) { const t = (clock.elapsedTime * 0.16 + i / N) % 1, a = i * 2.4 + t * 5; o.position.set(-2.6 + t * 5.2, Math.cos(a) * 0.66, Math.sin(a) * 0.66); o.scale.setScalar(0.045 * Math.sin(t * PI) + 0.012); o.updateMatrix(); e.current.setMatrixAt(i, o.matrix); }
    e.current.instanceMatrix.needsUpdate = true;
  });
  const half = (r: number, x: number, w: number, m: React.ReactNode) => <mesh position={[x, 0, 0]} rotation={[0.95, 0, PI / 2]}><cylinderGeometry args={[r, r, w, 48, 1, true, PI * 0.78, PI * 1.42]} />{m}</mesh>;
  return (
    <group rotation={[0.35, -0.5, 0.12]}>
      {half(0.5, 1.7, 3.4, <meshStandardMaterial color={C.copper} metalness={0.9} roughness={0.3} side={THREE.DoubleSide} />)}
      {half(0.46, 1.7, 3.4, <meshStandardMaterial color="#e6efe9" roughness={0.9} side={THREE.DoubleSide} />)}
      {half(0.5, -1.9, 3.0, <meshStandardMaterial color="#9ba7b1" metalness={0.75} roughness={0.55} side={THREE.DoubleSide} />)}
      <mesh position={[-0.2, 0, 0]} rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.6, 0.6, 0.62, 6]} /><Metal color="#8b97a2" rough={0.5} /></mesh>
      <mesh position={[0.31, 0, 0]} rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.57, 0.57, 0.36, 40]} /><Metal color="#d0834d" /></mesh>
      {[[0.75, 0.49, -0.05], [1.15, 0.47, -0.12], [1.6, 0.5, 0.0], [0.8, -0.42, 0.27], [1.3, -0.4, 0.29]].map((p, i) => <mesh key={i} position={p as P3} scale={[0.2, 0.07, 0.17]}><sphereGeometry args={[1, 18, 12]} /><Matte color={i % 2 ? C.patina : "#79bfa3"} rough={0.95} /></mesh>)}
      <mesh rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.36, 0.36, 6.4, 36]} /><meshPhysicalMaterial color="#6db3ee" transparent opacity={0.42} roughness={0.05} /></mesh>
      <mesh position={[-1.2, 0, 0]} rotation={[0, PI / 2, 0]}><torusGeometry args={[0.54, 0.05, 10, 40]} /><Metal color={C.brass} /></mesh>
      <Tube pts={[[-1.2, 0.56, 0], [-1.2, 1.2, 0], [-2.2, 1.7, -0.3], [-2.4, 3.6, -0.4]]} bend={0.4} r={0.045} color="#2f8f4e" />
      <instancedMesh ref={e} args={[undefined, undefined, N]} frustumCulled={false}><sphereGeometry args={[1, 10, 10]} /><meshBasicMaterial color="#ffd23f" toneMapped={false} /></instancedMesh>
    </group>
  );
}

function Pressure() {
  const all = useRef<THREE.Group>(null), needle = useRef<THREE.Group>(null), ring = useRef<THREE.Mesh>(null);
  const dial = useCanvas(512, 512, (x) => {
    x.fillStyle = "#fff"; x.fillRect(0, 0, 512, 512); x.translate(256, 256);
    const ang = (v: number) => PI * 0.75 + (v / 160) * PI * 1.5;
    x.lineWidth = 34; ([[40, 80, "#2f8f4e"], [80, 160, "#d42a22"]] as const).forEach(([a, b, c]) => { x.strokeStyle = c; x.beginPath(); x.arc(0, 0, 208, ang(a), ang(b)); x.stroke(); });
    x.fillStyle = "#14202e"; x.strokeStyle = "#14202e"; x.lineWidth = 6; x.font = "700 42px Archivo, Arial, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
    for (let v = 0; v <= 160; v += 20) { const a = ang(v); x.beginPath(); x.moveTo(Math.cos(a) * 188, Math.sin(a) * 188); x.lineTo(Math.cos(a) * 222, Math.sin(a) * 222); x.stroke(); x.fillText(String(v), Math.cos(a) * 146, Math.sin(a) * 146); }
    x.font = "600 38px Archivo, Arial, sans-serif"; x.fillText("PSI", 0, 120); x.setTransform(1, 0, 0, 1, 0, 0);
  });
  useFrame(({ clock }) => {
    const t = clock.elapsedTime % 3.4, hit = Math.exp(-t * 2.4) * Math.sin(t * 38);
    if (all.current) { all.current.position.y = hit * 0.05; all.current.rotation.z = hit * 0.012; }
    if (needle.current) { const v = 72 + Math.exp(-t * 1.5) * 62 + Math.sin(t * 30) * Math.exp(-t * 2) * 8; needle.current.rotation.z = PI * 0.75 - (v / 160) * PI * 1.5; }
    if (ring.current) { ring.current.position.x = 3.6 - t * 5; ring.current.scale.setScalar(1 + t * 0.12); (ring.current.material as THREE.MeshBasicMaterial).opacity = clamp(1.1 - t * 0.8) * 0.8; }
  });
  const bell = useMemo(() => new THREE.LatheGeometry(([[0.62, 0], [0.62, 0.16], [0.46, 0.24], [0.4, 0.6], [0.26, 0.95], [0.12, 1.05], [0.12, 1.35], [0, 1.36]] as [number, number][]).map(([a, b]) => new THREE.Vector2(a, b)), 48), []);
  return (
    <group rotation={[0.16, -0.3, 0]} position={[-0.35, -0.35, 0]}><group ref={all}>
      <Tube pts={[[-5, -0.6, 0], [5, -0.6, 0]]} r={0.26} color={C.copper} metal />
      <group position={[-0.95, -0.6, 0]}>
        <mesh rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.42, 0.42, 1.3, 40]} /><Metal color={C.brass} /></mesh>
        <Nut at={[-0.78, 0, 0]} axis="x" r={0.44} h={0.28} /><Nut at={[0.78, 0, 0]} axis="x" r={0.44} h={0.28} />
        <mesh geometry={bell} position={[0, 0.34, 0]}><Metal color={C.brass} rough={0.34} /></mesh>
        <mesh position={[0, -0.5, 0]}><cylinderGeometry args={[0.32, 0.26, 0.3, 32]} /><Metal color={C.brass} /></mesh>
      </group>
      <group position={[1.35, -0.6, 0]}>
        <mesh rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.34, 0.34, 0.5, 36]} /><Metal color="#d0834d" /></mesh>
        <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.12, 0.12, 0.8, 20]} /><Metal color={C.brass} /></mesh>
        <group position={[0, 1.65, 0.06]} rotation={[0, 0.2, 0]}>
          <mesh rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.98, 0.98, 0.34, 64]} /><Metal color="#c3ccd4" rough={0.2} /></mesh>
          <mesh position={[0, 0, 0.175]}><circleGeometry args={[0.9, 64]} /><meshBasicMaterial map={dial} toneMapped={false} /></mesh>
          <group ref={needle} position={[0, 0, 0.2]}><RBox size={[0.78, 0.045, 0.02]} r={0.009} position={[0.28, 0, 0]}><Matte color="#14202e" /></RBox><mesh rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.08, 0.08, 0.05, 24]} /><Matte color="#14202e" /></mesh></group>
        </group>
      </group>
      <mesh ref={ring} position={[0, -0.6, 0]} rotation={[0, PI / 2, 0]}><torusGeometry args={[0.36, 0.045, 10, 48]} /><meshBasicMaterial color="#4aa3ff" transparent toneMapped={false} /></mesh>
    </group></group>
  );
}

export const SCENES: Record<SceneKind, { Model: (p: { progress?: Progress }) => React.ReactNode; z: number; y?: number }> = {
  heater: { Model: Heater, z: 11.5, y: -0.45 }, flush: { Model: Flush, z: 14.6, y: -0.7 }, manifold: { Model: Manifold, z: 11 }, gas: { Model: Gas, z: 12.4 },
  toilet: { Model: Toilet, z: 9.5, y: 0.3 }, building: { Model: Building, z: 12.6, y: 0.1 }, pinhole: { Model: Pinhole, z: 8.5 }, corrosion: { Model: Corrosion, z: 9 }, pressure: { Model: Pressure, z: 10, y: 0.35 },
};
