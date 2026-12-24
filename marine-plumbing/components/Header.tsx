"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type L = { label: string; url: string; newTab?: boolean };
type Item = L & { children: L[] };
const A = ({ l, ...p }: { l: L } & React.AnchorHTMLAttributes<HTMLAnchorElement>) => l.newTab || !l.url.startsWith("/") ? <a href={l.url} {...(l.newTab ? { target: "_blank", rel: "noopener" } : {})} {...p}>{l.label}</a> : <Link href={l.url} {...p}>{l.label}</Link>;

export default function Header({ name, logo, phone, tel, items, showCall }: { name: string; logo: string; phone: string; tel: string; items: Item[]; showCall: boolean }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [sub, setSub] = useState<number | null>(null);
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => { setOpen(false); setSub(null); }, [path]);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); setSub(null); } };
    const out = (e: PointerEvent) => { if (!list.current?.contains(e.target as Node)) setSub(null); };
    addEventListener("keydown", esc); addEventListener("pointerdown", out);
    document.body.style.overflow = open ? "hidden" : "";
    return () => { removeEventListener("keydown", esc); removeEventListener("pointerdown", out); document.body.style.overflow = ""; };
  }, [open]);
  const cur = (h: string) => (path === h ? "page" as const : undefined);
  return (
    <header className="head">
      <div className="head-in">
        <Link href="/" className="logo" aria-label={`${name}, home`}><Image src={logo} alt="" width={408} height={267} priority sizes="110px" /></Link>
        <nav className={`nav ${open ? "open" : ""}`} id="nav" aria-label="Main">
          <ul ref={list}>
            {items.map((m, i) => (
              <li key={m.url + m.label} className={m.children.length ? `has-sub ${sub === i ? "open" : ""}` : undefined}>
                <A l={m} aria-current={cur(m.url)} />
                {!!m.children.length && <>
                  <button type="button" aria-expanded={sub === i} aria-controls={`sub-${i}`} aria-label={`Show pages under ${m.label}`} onClick={() => setSub(sub === i ? null : i)}><svg width="12" height="8" viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5 6 6.5l5-5" fill="none" stroke="currentColor" strokeWidth="2" /></svg></button>
                  <ul className="sub" id={`sub-${i}`}>{m.children.map((s) => <li key={s.url + s.label}><A l={s} aria-current={cur(s.url)} /></li>)}</ul>
                </>}
              </li>
            ))}
          </ul>
        </nav>
        {showCall && <a className="btn head-call" href={tel}><span className="wide">Call </span>{phone}</a>}
        <button type="button" className="burger" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}><span className="sr">{open ? "Close menu" : "Open menu"}</span><i /><i /></button>
      </div>
    </header>
  );
}
