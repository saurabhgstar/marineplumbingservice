"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { sendLead, type LeadState } from "@/app/(site)/actions";
import type { Topic } from "@/lib/types";
import Stage from "./three/Stage";

const ICONS: Record<string, React.ReactNode> = {
  heater: <><rect x="11" y="4" width="18" height="24" rx="3" /><path d="M16 21h8M15 28v8M25 28v8" /><path d="M20 8c-3 3.5-4 5-4 7a4 4 0 0 0 8 0c0-2-1-3.5-4-7Z" /></>,
  leak: <><path d="M3 10h22a7 7 0 0 1 7 7v3M3 18h20a2 2 0 0 1 2 2M23 20h11" /><path d="M29 25c-2.5 3.5-4 5-4 7a4 4 0 0 0 8 0c0-2-1.500-3.5-4-7Z" /></>,
  gas: <><path d="M20 4c1 6-8 9-8 18a8.5 8.5 0 0 0 17 0c0-4-2-6-3-9-1 2-2 3-3.5 3C23 11 22 7 20 4Z" /><path d="M5 36h30" /></>,
  pressure: <><circle cx="20" cy="18" r="13" /><path d="m20 18 6-6M11 22a10 10 0 0 1 2-11M20 31v5M12 36h16" /></>,
  toilet: <><path d="M9 4h10v13H9zM7 17h26c0 7-4 11-10 12v7H13v-8C9 26 7 22 7 17Z" /></>,
  other: <><path d="M25 5a9 9 0 0 0-8 12L5 29a4 4 0 0 0 6 6l12-12a9 9 0 0 0 12-10l-6 5-6-2-1-6 5-5a9 9 0 0 0-2 0Z" /></>,
};
type V = Record<"topic" | "issue" | "firstName" | "lastName" | "phone" | "email" | "street" | "city" | "zip", string>;
const digits = (s: string) => s.replace(/\D/g, "").replace(/^1(?=\d{10})/, "");
const asPhone = (s: string) => { const d = digits(s); if (/[^\d\s().+-]/.test(s) || d.length > 10) return s; return d.length < 4 ? d : d.length < 7 ? `(${d.slice(0, 3)}) ${d.slice(3)}` : `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`; };

/* Two short steps. The heater beside the form follows along: it opens, lights and reaches 120° as the form is filled in. */
export type PanelForm = { topics: Topic[]; stepOne: string; stepTwo: string; moreLabel: string; button: string; showAddress: boolean; requireEmail: boolean; doneTitle: string; doneText: string; consent: string };
export default function RequestPanel({ children, form: set, phone, tel, pick, enabled }: { children: React.ReactNode; form: PanelForm; phone: string; tel: string; pick?: string; enabled: boolean }) {
  const [s, act, busy] = useActionState<LeadState, FormData>(sendLead, {});
  const [v, setV] = useState<V>({ topic: pick ?? "", issue: "", firstName: "", lastName: "", phone: "", email: "", street: "", city: "", zip: "" });
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(1);
  const [err, setErr] = useState<Record<string, string>>({});
  const [at, setAt] = useState(0);
  const path = usePathname();
  const form = useRef<HTMLFormElement>(null), title = useRef<HTMLHeadingElement>(null), moved = useRef(false);
  const heat = useRef(0);
  useEffect(() => { setAt(Date.now()); setReady(true); }, []);
  const okPhone = digits(v.phone).length >= 10;
  const done = s.ok ? 1 : (v.topic ? 0.22 : 0) + (v.issue.trim() ? 0.12 : 0) + (step === 2 ? 0.16 : 0) + (v.firstName.trim() ? 0.14 : 0) + (okPhone ? 0.2 : 0);
  useEffect(() => {
    let raf = 0;
    const go = () => { const d = done - heat.current; heat.current = Math.abs(d) < 0.002 ? done : heat.current + d * 0.045; if (heat.current !== done) raf = requestAnimationFrame(go); };
    raf = requestAnimationFrame(go); return () => cancelAnimationFrame(raf);
  }, [done]);
  useEffect(() => { if (moved.current) title.current?.focus({ preventScroll: false }); }, [step, s.ok]);
  useEffect(() => {
    if (s.errors) { setErr(s.errors); if (s.errors.issue && !s.errors.firstName && !s.errors.phone) setStep(1); }
    if (s.ok) (window as any).dataLayer?.push({ event: "generate_lead" });
  }, [s]);
  const put = (k: keyof V) => (e: { target: { value: string } }) => { setV({ ...v, [k]: k === "phone" ? asPhone(e.target.value) : e.target.value }); setErr(({ [k]: _, ...rest }) => (k === "topic" ? {} : rest)); };
  const turn = (n: number) => { moved.current = true; setStep(n); };
  const next = () => { if (!v.topic && !v.issue.trim()) return setErr({ issue: "Pick one above, or describe the problem here" }); setErr({}); turn(2); };
  const submit = (e: React.FormEvent) => {
    e.preventDefault(); moved.current = true;
    if (step === 1) return next();
    const x: Record<string, string> = {};
    if (!v.firstName.trim()) x.firstName = "Enter your first name";
    if (!okPhone) x.phone = "Enter a 10-digit phone number";
    if (set.requireEmail && !v.email.trim()) x.email = "Enter your email address";
    else if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) x.email = "Check the email address";
    setErr(x);
    const first = Object.keys(x)[0];
    if (first) return document.getElementById(`f-${first}`)?.focus();
    const data = new FormData(form.current!);
    startTransition(() => act(data));
  };
  const field = (k: keyof V, label: string, p: React.InputHTMLAttributes<HTMLInputElement> = {}, cls = "") => (
    <div className={`field ${cls}`}>
      <label htmlFor={`f-${k}`}>{label}</label>
      <span className="inp"><input id={`f-${k}`} name={k} value={v[k]} onChange={put(k)} aria-invalid={!!err[k]} aria-describedby={err[k] ? `e-${k}` : undefined} {...p} /></span>
      {err[k] && <p className="err" id={`e-${k}`}>{err[k]}</p>}
    </div>
  );
  return (
    <div className="rq" data-in="rise">
      <div className="rq-side">
        <div className="rq-copy">{children}</div>
        <Stage kind="heater" progress={heat} enabled={enabled} label="3D water heater that opens and heats up as you fill in the form" className="rq-stage" />
      </div>
      <div className="rq-main">
        {s.ok ? (
          <div className="rq-done" role="status">
            <div className="rq-water" aria-hidden="true"><svg viewBox="0 0 1440 60" preserveAspectRatio="none"><path d="M0 26C60 6 120 6 180 26S300 46 360 26 480 6 540 26 660 46 720 26 840 6 900 26 1020 46 1080 26 1200 6 1260 26 1380 46 1440 26V60H0Z" /></svg></div>
            <svg className="rq-tick" viewBox="0 0 80 80" width="88" height="88" aria-hidden="true"><circle cx="40" cy="40" r="36" /><path d="m25 41 11 11 20-23" /></svg>
            <h3 ref={title} tabIndex={-1}>{set.doneTitle}</h3>
            <p>Thanks{v.firstName && `, ${v.firstName.trim()}`}. {set.doneText} If it can’t wait, call <a href={tel}>{phone}</a>.</p>
          </div>
        ) : (
          <form ref={form} action={act} onSubmit={submit} noValidate data-step={ready ? step : "all"}>
            <ol className="rq-pipe" style={{ "--f": step === 1 ? (v.topic || v.issue ? 0.5 : 0.12) : 0.5 + (v.firstName.trim() ? 0.22 : 0) + (okPhone ? 0.28 : 0) } as React.CSSProperties}>
              <li aria-current={step === 1 ? "step" : undefined}><button type="button" onClick={() => turn(1)}>The problem</button></li>
              <li aria-current={step === 2 ? "step" : undefined}><button type="button" onClick={() => (step === 1 ? (moved.current = true, next()) : undefined)}>Your details</button></li>
            </ol>
            {s.message && <p className="form-msg" role="alert">{s.message}</p>}
            <div className="rq-step" data-n="1" hidden={ready && step !== 1}>
              <h3 ref={step === 1 ? title : undefined} tabIndex={-1} id="rq-q">{set.stepOne}</h3>
              <div className="tiles" role="radiogroup" aria-labelledby="rq-q">
                {set.topics.map(({ label: t, icon }) => <label key={t}><input type="radio" name="topic" value={t} checked={v.topic === t} onChange={put("topic")} /><span><svg viewBox="0 0 40 40" aria-hidden="true">{ICONS[icon] ?? ICONS.other}</svg>{t}</span></label>)}
              </div>
              <div className="field">
                <label htmlFor="f-issue">{set.moreLabel}{v.topic && " (optional)"}</label>
                <span className="inp"><textarea id="f-issue" name="issue" rows={3} value={v.issue} onChange={put("issue")} placeholder="Where it is, when it started, any error code" aria-invalid={!!err.issue} aria-describedby={err.issue ? "e-issue" : undefined} /></span>
                {err.issue && <p className="err" id="e-issue">{err.issue}</p>}
              </div>
              {ready && <button type="button" className="btn big" onClick={next}>Continue</button>}
            </div>
            <div className="rq-step" data-n="2" hidden={ready && step !== 2}>
              <h3 ref={step === 2 ? title : undefined} tabIndex={-1}>{set.stepTwo}</h3>
              <p className="rq-hint">We only need your first name{set.requireEmail ? ", phone number and email" : " and phone number"}. The rest helps us arrive prepared.</p>
              <div className="fields">
                {field("firstName", "First name", { required: true, autoComplete: "given-name" })}
                {field("lastName", "Last name", { autoComplete: "family-name" })}
                {field("phone", "Phone", { required: true, type: "tel", autoComplete: "tel" })}
                {field("email", "Email", { type: "email", autoComplete: "email", required: set.requireEmail })}
                {set.showAddress && <>{field("street", "Street address", { autoComplete: "street-address" }, "wide")}
                {field("city", "City", { autoComplete: "address-level2" })}
                {field("zip", "Zip code", { autoComplete: "postal-code", inputMode: "numeric" })}</>}
              </div>
              {set.consent && <label className="consent"><input type="checkbox" name="consent" /><span>{set.consent} <Link href="/acceptable-use-policy/">Acceptable use policy</Link></span></label>}
              <div className="rq-go"><button className="btn big" disabled={busy}>{busy ? "Sending…" : set.button}</button>{ready && <button type="button" className="rq-back" onClick={() => turn(1)}>Back</button>}</div>
            </div>
            <div className="trap" aria-hidden="true"><label>Company<input name="company" tabIndex={-1} autoComplete="off" /></label></div>
            <input type="hidden" name="at" value={at} /><input type="hidden" name="page" value={path} />
          </form>
        )}
      </div>
    </div>
  );
}
