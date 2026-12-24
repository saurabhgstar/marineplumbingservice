"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useActionState, useEffect, useRef, useState } from "react";
import { sendLead, type LeadState } from "@/app/(site)/actions";

export default function RequestForm({ consent, phone, tel, topic }: { consent: string; phone: string; tel: string; topic?: string }) {
  const [s, act, busy] = useActionState<LeadState, FormData>(sendLead, {});
  const [at, setAt] = useState(0);
  const path = usePathname();
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => setAt(Date.now()), []);
  useEffect(() => { if (s.ok || s.message) top.current?.focus(); if (s.ok) (window as any).dataLayer?.push({ event: "generate_lead" }); }, [s]);
  const f = (name: string, label: string, p: React.InputHTMLAttributes<HTMLInputElement> = {}, wide = false) => (
    <div className={`field ${wide ? "wide" : ""}`}>
      <label htmlFor={`f-${name}`}>{label}{!p.required && <span> (optional)</span>}</label>
      <input id={`f-${name}`} name={name} defaultValue={s.values?.[name]} aria-invalid={!!s.errors?.[name]} aria-describedby={s.errors?.[name] ? `e-${name}` : undefined} {...p} />
      {s.errors?.[name] && <p className="err" id={`e-${name}`}>{s.errors[name]}</p>}
    </div>
  );
  if (s.ok) return <div className="form done" ref={top} tabIndex={-1} role="status"><svg viewBox="0 0 80 80" width="72" height="72" aria-hidden="true"><path className="drop" d="M40 8C28 26 18 36 18 50a22 22 0 0 0 44 0C62 36 52 26 40 8Z" /><path className="tick" d="m29 50 8 8 15-16" /></svg><h3>Request sent</h3><p>We’ll get back to you as soon as we can. If it can’t wait, call <a href={tel}>{phone}</a>.</p></div>;
  return (
    <form className="form" action={act} noValidate key={JSON.stringify(s.values ?? 0)}>
      <div ref={top} tabIndex={-1} role="alert" className="form-top">{s.message && <p className="form-msg">{s.message}</p>}</div>
      <div className="fields">
        {f("firstName", "First name", { required: true, autoComplete: "given-name" })}
        {f("lastName", "Last name", { autoComplete: "family-name" })}
        {f("phone", "Phone", { required: true, type: "tel", autoComplete: "tel" })}
        {f("email", "Email", { type: "email", autoComplete: "email" })}
        {f("street", "Street address", { autoComplete: "street-address" }, true)}
        {f("city", "City", { autoComplete: "address-level2" })}
        {f("zip", "Zip code", { autoComplete: "postal-code", inputMode: "numeric" })}
        <div className="field wide">
          <label htmlFor="f-issue">What’s wrong?</label>
          <textarea id="f-issue" name="issue" rows={4} required defaultValue={s.values?.issue ?? (topic ? `${topic}: ` : "")} aria-invalid={!!s.errors?.issue} aria-describedby={s.errors?.issue ? "e-issue" : undefined} />
          {s.errors?.issue && <p className="err" id="e-issue">{s.errors.issue}</p>}
        </div>
      </div>
      <div className="trap" aria-hidden="true"><label>Company<input name="company" tabIndex={-1} autoComplete="off" /></label></div>
      <input type="hidden" name="at" value={at} /><input type="hidden" name="page" value={path} />
      <label className="consent"><input type="checkbox" name="consent" /><span>{consent} <Link href="/acceptable-use-policy/">Acceptable use policy</Link></span></label>
      <button className="btn big" disabled={busy}>{busy ? "Sending…" : "Send request"}</button>
    </form>
  );
}
