"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useActionState, useEffect, useState, useTransition } from "react";
import { addRedirect, addUser, changePassword, deleteLead, deleteRedirect, deleteUser, login, sendTest, updateLead, type Result } from "@/app/admin/actions";
import type { LeadStatus } from "@/lib/types";

export const STATUS: [LeadStatus, string][] = [["new", "New"], ["contacted", "Contacted"], ["scheduled", "Scheduled"], ["done", "Done"], ["spam", "Spam"]];

export function Side({ groups }: { groups: { title: string; links: { label: string; href: string; n?: number }[] }[] }) {
  const path = usePathname(); const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  return <><button type="button" className="menu-b" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button><nav className={open ? "open" : ""} aria-label="Dashboard">{groups.map((g) => <div key={g.title}><h2>{g.title}</h2><ul>{g.links.map((l) => <li key={l.href}><Link href={l.href} aria-current={path === l.href || (l.href !== "/admin/" && path.startsWith(l.href)) ? "page" : undefined}>{l.label}{!!l.n && <em>{l.n}</em>}</Link></li>)}</ul></div>)}</nav></>;
}
export function LoginForm() {
  const [s, act, busy] = useActionState<Result, FormData>(login, {});
  return <form action={act} className="card login"><h1>Sign in</h1>{s.message && <p className="aerr" role="alert">{s.message}</p>}<div className="af"><label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="username" required /></div><div className="af"><label htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete="current-password" required /></div><button className="b main" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button></form>;
}
export function LeadPanel({ id, status, notes }: { id: string; status: LeadStatus; notes: string }) {
  const [s, setS] = useState(status); const [n, setN] = useState(notes); const [msg, setMsg] = useState(""); const [ask, setAsk] = useState(false); const [, go] = useTransition(); const router = useRouter();
  const put = (p: { status?: LeadStatus; notes?: string }) => go(async () => { const r = await updateLead(id, p); setMsg(r.message ?? "Saved"); router.refresh(); });
  return <section className="card"><h2>Follow up</h2><div className="stat-b" role="group" aria-label="Status">{STATUS.map(([k, l]) => <button key={k} type="button" className="b" aria-pressed={s === k} onClick={() => { setS(k); put({ status: k }); }}>{l}</button>)}</div><div className="af"><label htmlFor="notes">Private notes</label><textarea id="notes" rows={5} value={n} onChange={(e) => { setN(e.target.value); setMsg(""); }} /></div><div className="row"><button type="button" className="b main" onClick={() => put({ notes: n })}>Save notes</button><span role="status">{msg}</span>{ask ? <span className="ask">Delete for good? <button type="button" className="b red" onClick={() => go(() => deleteLead(id))}>Delete</button><button type="button" className="b quiet" onClick={() => setAsk(false)}>Keep it</button></span> : <button type="button" className="b quiet red" onClick={() => setAsk(true)}>Delete request</button>}</div></section>;
}
export function Redirects({ items }: { items: { id: string; from: string; to: string }[] }) {
  const [a, setA] = useState(""); const [b, setB] = useState(""); const [m, setM] = useState(""); const [busy, go] = useTransition(); const router = useRouter();
  return <section className="card"><h2>Redirects</h2><p>Send visitors and search engines from an old address to the right page.</p>
    <form className="redir" onSubmit={(e) => { e.preventDefault(); go(async () => { const r = await addRedirect(a, b); setM(r.message ?? "Added"); if (r.ok) { setA(""); setB(""); router.refresh(); } }); }}><div className="af"><label htmlFor="rf">Old address</label><input id="rf" placeholder="/old-page/" value={a} onChange={(e) => setA(e.target.value)} /></div><div className="af"><label htmlFor="rt">New address</label><input id="rt" placeholder="/new-page/" value={b} onChange={(e) => setB(e.target.value)} /></div><button className="b main" disabled={busy}>Add redirect</button></form><p role="status">{m}</p>
    <div className="scroll"><table><thead><tr><th>From</th><th>To</th><th><span className="sr">Actions</span></th></tr></thead><tbody>{items.map((r) => <tr key={r.id}><td>{r.from}</td><td>{r.to}</td><td><button type="button" className="b quiet red" onClick={() => go(async () => { await deleteRedirect(r.id); router.refresh(); })}>Remove</button></td></tr>)}</tbody></table></div></section>;
}
export function AddUser() {
  const [s, act, busy] = useActionState<Result, FormData>(addUser, {});
  return <form action={act} className="card"><h2>Add a person</h2>{s.message && <p role="status" className={s.ok ? "good-t" : "aerr"}>{s.message}</p>}<div className="agrid"><div className="af"><label htmlFor="un">Name</label><input id="un" name="name" /></div><div className="af"><label htmlFor="ue">Email</label><input id="ue" name="email" type="email" /></div><div className="af"><label htmlFor="up">Password</label><input id="up" name="password" type="password" autoComplete="new-password" /><p className="ahelp">At least 10 characters.</p></div><div className="af"><label htmlFor="ur">Access</label><select id="ur" name="role"><option value="editor">Editor: content and requests</option><option value="admin">Admin: everything</option></select></div></div><button className="b main" disabled={busy}>Add person</button></form>;
}
export function RemoveUser({ id, name }: { id: string; name: string }) {
  const [m, setM] = useState(""); const router = useRouter();
  return <><button type="button" className="b quiet red" onClick={async () => { if (!confirm(`Remove ${name}? They won’t be able to sign in.`)) return; const r = await deleteUser(id); setM(r.message ?? ""); router.refresh(); }}>Remove</button> {m}</>;
}
export function Password() {
  const [s, act, busy] = useActionState<Result, FormData>(changePassword, {});
  return <form action={act} className="card"><h2>Change your password</h2>{s.message && <p role="status" className={s.ok ? "good-t" : "aerr"}>{s.message}</p>}<div className="agrid"><div className="af"><label htmlFor="po">Current password</label><input id="po" name="old" type="password" autoComplete="current-password" /></div><div className="af"><label htmlFor="pn">New password</label><input id="pn" name="next" type="password" autoComplete="new-password" /></div></div><button className="b main" disabled={busy}>Change password</button></form>;
}
export function Importer({ count }: { count: number }) {
  const [log, setLog] = useState<string[]>([]); const [at, setAt] = useState<[number, number] | null>(null); const [busy, setBusy] = useState(false); const [ask, setAsk] = useState(false); const router = useRouter();
  const call = async (b: object) => { const r = await fetch("/api/admin/import/", { method: "POST", body: JSON.stringify(b), headers: { "Content-Type": "application/json" } }); const j = await r.json().catch(() => ({ message: "The server stopped answering." })); if (!r.ok) throw new Error(j.message); return j; };
  const files = async () => { setBusy(true); setLog([]); let bad = 0; try { const { urls } = await call({ step: "list" }); for (const [i, u] of urls.entries()) { setAt([i, urls.length]); try { await call({ step: "file", url: u }); } catch (e: any) { bad++; setLog((l) => [...l, `${u.split("/").pop()}: ${e.message}`]); } } setAt([urls.length, urls.length]); setLog((l) => [...l, bad ? `Finished. ${bad} of ${urls.length} files couldn’t be copied. Run it again to retry them.` : `Finished. ${urls.length} files copied.`]); } catch (e: any) { setLog([e.message]); } setBusy(false); router.refresh(); };
  const texts = async () => { setAsk(false); setBusy(true); try { const { count } = await call({ step: "texts" }); setLog([`${count} texts copied from the old site.`]); } catch (e: any) { setLog([e.message]); } setBusy(false); router.refresh(); };
  return <><section className="card"><h2>Photos and files</h2><p>{count ? `${count} photos and files still load from the old website. Copy them here before the domain moves to this site, or they’ll stop working.` : "Everything has been copied. Nothing depends on the old website."}</p>{!!count && <button type="button" className="b main" disabled={busy} onClick={files}>{busy ? "Copying…" : "Copy photos and files"}</button>}{at && <progress max={at[1]} value={at[0]} aria-label="Copy progress" />}</section>
    <section className="card"><h2>Original article and policy text</h2><p>The articles and policies here were rewritten for clarity. Use this to replace them with the exact text from the old website instead. It overwrites any edits you’ve made to them.</p>{ask ? <span className="ask">Replace the current text? <button type="button" className="b red" onClick={texts}>Replace</button><button type="button" className="b quiet" onClick={() => setAsk(false)}>Keep it</button></span> : <button type="button" className="b" disabled={busy} onClick={() => setAsk(true)}>Bring back the original text</button>}</section>
    {!!log.length && <section className="card" role="status"><ul className="log">{log.map((l) => <li key={l}>{l}</li>)}</ul></section>}</>;
}

export function MailTest({ ready, to }: { ready: boolean; to: string }) {
  const [v, setV] = useState(to); const [r, setR] = useState<Result>({}); const [busy, go] = useTransition();
  return <section className="card"><h2>{ready ? "Requests are emailed to you" : "Requests aren’t emailed yet"}</h2><p>{ready ? "Send a test whenever you change the settings below." : "Fill in the email settings below and save. Then send a test. Until then, requests are only saved in this dashboard."}</p>
    <form className="row" onSubmit={(e) => { e.preventDefault(); setR({}); go(async () => setR(await sendTest(v))); }}><input type="email" aria-label="Send the test to" placeholder="you@example.com" value={v} onChange={(e) => setV(e.target.value)} style={{ maxWidth: 320 }} /><button className="b" disabled={busy}>{busy ? "Sending…" : "Send a test"}</button><span role="status" className={r.ok ? "good-t" : "aerr"}>{r.message}</span></form></section>;
}
