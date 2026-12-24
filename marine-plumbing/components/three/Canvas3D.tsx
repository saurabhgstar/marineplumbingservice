"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { SceneKind } from "@/lib/types";
import { ramp, type Progress } from "./parts";
import { SCENES } from "./scenes";

function Room() {
  const { gl, scene, invalidate } = useThree();
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl), room = new RoomEnvironment();
    const rt = pm.fromScene(room, 0.04);
    scene.environment = rt.texture; scene.environmentIntensity = 0.5; invalidate();
    return () => { scene.environment = null; rt.dispose(); pm.dispose(); room.dispose(); };
  }, [gl, scene, invalidate]);
  return null;
}

function Rig({ kind, progress, still }: { kind: SceneKind; progress?: Progress; still: boolean }) {
  const spin = useRef<THREE.Group>(null);
  const born = useRef(0);
  const { camera, size, invalidate } = useThree();
  const { Model, z, y = 0 } = SCENES[kind];
  const mouse = useRef({ x: 0, y: 0 });
  useEffect(() => {
    if (still) return;
    const f = (e: PointerEvent) => { mouse.current = { x: (e.clientX / innerWidth) * 2 - 1, y: (e.clientY / innerHeight) * 2 - 1 }; };
    addEventListener("pointermove", f, { passive: true });
    return () => removeEventListener("pointermove", f);
  }, [still]);
  useEffect(() => { if (still) invalidate(); }, [still, kind, invalidate]);
  useFrame(({ clock }, dt) => {
    const g = spin.current; if (!g) return;
    if (!born.current) born.current = clock.elapsedTime || 0.001;
    const grow = still ? 1 : ramp(clock.elapsedTime - born.current, 0, 0.7);
    const p = progress?.current ?? 0, t = still ? 0 : clock.elapsedTime, k = 1 - Math.exp(-dt * 4);
    const open = progress ? ramp(p, 0.06, 0.3) : 0;
    const ry = (progress ? -0.42 + open * 0.34 : Math.sin(t * 0.35) * 0.28) + mouse.current.x * 0.12, rx = 0.06 + mouse.current.y * 0.06;
    g.rotation.y = still || grow < 0.05 ? ry : THREE.MathUtils.lerp(g.rotation.y, ry, k);
    g.rotation.x = still ? rx : THREE.MathUtils.lerp(g.rotation.x, rx, k);
    g.position.y = still ? 0 : Math.sin(t * 0.7) * 0.05;
    g.scale.setScalar(0.86 + 0.14 * grow);
    // Pull back on narrow canvases so the whole model stays in frame.
    const fit = Math.max(1, 1.02 / (size.width / size.height));
    camera.position.set(0, y, (z - (progress ? open * 1.6 - ramp(p, 0.8, 1) * 0.6 : 0)) * fit);
    camera.lookAt(0, y, 0);
  });
  return <group ref={spin}><Model progress={progress} /></group>;
}

export default function Canvas3D({ kind, progress, active, still, onReady }: { kind: SceneKind; progress?: Progress; active: boolean; still: boolean; onReady: () => void }) {
  const dpr = useMemo<[number, number]>(() => [1, 1.75], []);
  return (
    <Canvas aria-hidden="true" dpr={dpr} frameloop={still ? "demand" : active ? "always" : "never"} camera={{ fov: 30, near: 0.1, far: 60 }} gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 0.92; requestAnimationFrame(() => requestAnimationFrame(onReady)); }}>
      <Room />
      <ambientLight intensity={0.2} />
      <directionalLight position={[4, 6, 7]} intensity={1.35} />
      <directionalLight position={[-6, 2, 3]} intensity={0.5} color="#a9ceff" />
      <Rig key={kind} kind={kind} progress={progress} still={still} />
    </Canvas>
  );
}
