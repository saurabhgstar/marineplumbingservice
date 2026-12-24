"use client";
import Link from "next/link";
import { useState } from "react";

/* Nick's three warning signs, from his Plumbing 101 article: over 80 PSI, over 120°F, pump running all day. */
export default function HomeCheck({ tel, phone }: { tel: string; phone: string }) {
  const [psi, setPsi] = useState(95);
  const [temp, setTemp] = useState(130);
  const [pump, setPump] = useState<"none" | "timer" | "always">("none");
  const bad = [psi > 80, temp > 120, pump === "always"].filter(Boolean).length;
  const angle = -135 + ((psi - 20) / 140) * 270;
  const verdict = [
    ["All three look fine", "Keep it that way. Check your pressure once a year, since the valve that controls it lasts 8 to 10 years."],
    ["One thing to fix", "One problem on its own wears pipe out sooner than it should. It’s usually a simple job."],
    ["Two out of three", "Pipe warranties usually exclude damage from these conditions. Get them corrected soon."],
    ["All three at once", "This combination causes widespread pinhole leaks that can’t be reversed. Turn the heater down, unplug the pump and call us."],
  ][bad];
  const arc = (a: number, b: number) => { const p = (d: number) => [100 + 78 * Math.sin((d * Math.PI) / 180), 100 - 78 * Math.cos((d * Math.PI) / 180)]; const [x1, y1] = p(a), [x2, y2] = p(b); return `M${x1} ${y1}A78 78 0 ${b - a > 180 ? 1 : 0} 1 ${x2} ${y2}`; };
  const at80 = -135 + (60 / 140) * 270;
  return (
    <div className="check">
      <svg className="dial" viewBox="0 0 200 200" role="img" aria-label={`Pressure gauge reading ${psi} PSI`}>
        <circle cx="100" cy="100" r="97" className="dial-rim" /><circle cx="100" cy="100" r="90" className="dial-face" />
        <path d={arc(-135, at80)} className="dial-ok" /><path d={arc(at80, 135)} className="dial-bad" />
        {[20, 40, 60, 80, 100, 120, 140, 160].map((v) => { const a = ((-135 + ((v - 20) / 140) * 270) * Math.PI) / 180; return <text key={v} x={100 + 57 * Math.sin(a)} y={104 - 57 * Math.cos(a)}>{v}</text>; })}
        <g className="needle" style={{ transform: `rotate(${angle}deg)` }}><path d="M97.5 112 100 32l2.5 80Z" /></g><circle cx="100" cy="100" r="8" className="dial-pin" />
        <text x="100" y="166" className="dial-read">{psi} PSI</text>
      </svg>
      <div className="check-in">
        <label className="range"><span>Water pressure <b>{psi} PSI</b></span><input type="range" min={40} max={140} value={psi} onChange={(e) => setPsi(+e.target.value)} data-bad={psi > 80} /></label>
        <label className="range"><span>Hot water temperature <b>{temp}°F</b></span><input type="range" min={100} max={160} value={temp} onChange={(e) => setTemp(+e.target.value)} data-bad={temp > 120} /></label>
        <fieldset className="seg"><legend>Recirculation pump</legend>
          {([["none", "Don’t have one"], ["timer", "On a timer"], ["always", "Runs all day"]] as const).map(([k, l]) => <label key={k}><input type="radio" name="pump" checked={pump === k} onChange={() => setPump(k)} /><span>{l}</span></label>)}
        </fieldset>
        <div className="verdict" data-bad={bad} aria-live="polite">
          <h3>{verdict[0]}</h3><p>{verdict[1]}</p>
          <p className="verdict-links">{psi > 80 && <Link href="/pressure-problems-banging-pipes/">Fixing high pressure</Link>}{(temp > 120 || pump === "always") && <Link href="/plumbing-101-water-temperature-pressure-and-plastic-water-piping-pex-cpvc-pvc-poly-failures/">Why heat and pumps matter</Link>}{bad > 0 && <a href={tel}>Call {phone}</a>}</p>
        </div>
      </div>
    </div>
  );
}
