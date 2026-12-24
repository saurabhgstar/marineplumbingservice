"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type L = { label: string; href: string };
export default function Header({ name, logo, phone, tel, services }: { name: string; logo: string; phone: string; tel: string; services: L[] }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [sub, setSub] = useState(false);
  const drop = useRef<HTMLLIElement>(null);
  useEffect(() => { setOpen(false); setSub(false); }, [path]);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); setSub(false); } };
    const out = (e: PointerEvent) => { if (!drop.current?.contains(e.target as Node)) setSub(false); };
    addEventListener("keydown", esc); addEventListener("pointerdown", out);
    document.body.style.overflow = open ? "hidden" : "";
    return () => { removeEventListener("keydown", esc); removeEventListener("pointerdown", out); document.body.style.overflow = ""; };
  }, [open]);
  const nav: L[] = [{ label: "About", href: "/about-us/" }, { label: "Gallery", href: "/gallery/" }, { label: "Projects", href: "/recent-projects/" }, { label: "Reviews", href: "/reviews/" }, { label: "Resources", href: "/resources/" }, { label: "Advice", href: "/blog/" }, { label: "Contact", href: "/contact/" }];
  const cur = (h: string) => (path === h ? "page" as const : undefined);
  return (
    <header className="head">
      <div className="head-in">
        <Link href="/" className="logo" aria-label={`${name}, home`}><Image src={logo} alt="" width={408} height={267} priority sizes="110px" /></Link>
        <nav className={`nav ${open ? "open" : ""}`} id="nav" aria-label="Main">
          <ul>
            <li className={`has-sub ${sub ? "open" : ""}`} ref={drop}>
              <Link href="/services/" aria-current={cur("/services/")}>Services</Link>
              <button type="button" aria-expanded={sub} aria-controls="sub" aria-label="Show all services" onClick={() => setSub(!sub)}><svg width="12" height="8" viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5 6 6.5l5-5" fill="none" stroke="currentColor" strokeWidth="2" /></svg></button>
              <ul className="sub" id="sub">{services.map((s) => <li key={s.href}><Link href={s.href} aria-current={cur(s.href)}>{s.label}</Link></li>)}</ul>
            </li>
            {nav.map((n) => <li key={n.href}><Link href={n.href} aria-current={cur(n.href)}>{n.label}</Link></li>)}
          </ul>
        </nav>
        <a className="btn head-call" href={tel}><span className="wide">Call </span>{phone}</a>
        <button type="button" className="burger" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}><span className="sr">{open ? "Close menu" : "Open menu"}</span><i /><i /></button>
      </div>
    </header>
  );
}
