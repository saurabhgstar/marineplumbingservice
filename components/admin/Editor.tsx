"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { deleteDoc, saveDoc, saveSingle, type Result } from "@/app/admin/actions";
import type { Field } from "@/lib/schema";
import MediaPicker from "./MediaPicker";
import Preview from "./Preview";

type Set = (v: any) => void;

function Markdown({ id, value, set }: { id: string; value: string; set: Set }) {
  const ta = useRef<HTMLTextAreaElement>(null);
  const [show, setShow] = useState(false);
  const [pick, setPick] = useState(false);
  const wrap = (a: string, b = a, ph = "text") => { const t = ta.current!; const { selectionStart: s, selectionEnd: e } = t; const sel = value.slice(s, e) || ph; set(value.slice(0, s) + a + sel + b + value.slice(e)); requestAnimationFrame(() => { t.focus(); t.setSelectionRange(s + a.length, s + a.length + sel.length); }); };
  const line = (p: string) => { const t = ta.current!; const s = value.lastIndexOf("\n", t.selectionStart - 1) + 1; const e = value.indexOf("\n", t.selectionEnd); const end = e < 0 ? value.length : e; const block = value.slice(s, end).split("\n").map((l, i) => (p === "1. " ? `${i + 1}. ` : p) + l.replace(/^(#+ |- |\d+\. |> )/, "")).join("\n"); set(value.slice(0, s) + block + value.slice(end)); requestAnimationFrame(() => t.focus()); };
  return (
    <div className="md">
      <div className="md-bar" role="toolbar" aria-label="Text formatting">
        {([["Heading", () => line("## ")], ["Subheading", () => line("### ")], ["Bold", () => wrap("**")], ["List", () => line("- ")], ["Numbers", () => line("1. ")], ["Quote", () => line("> ")], ["Link", () => wrap("[", "](https://)", "link text")], ["Photo", () => setPick(true)]] as [string, () => void][]).map(([l, f]) => <button type="button" key={l} onClick={f} disabled={show}>{l}</button>)}
        <button type="button" aria-pressed={show} className="md-show" onClick={() => setShow(!show)}>{show ? "Keep writing" : "Preview"}</button>
      </div>
      {show ? <Preview text={value} /> : <textarea ref={ta} id={id} rows={18} value={value} onChange={(e) => set(e.target.value)} />}
      {pick && <MediaPicker onClose={() => setPick(false)} onPick={(m) => { setPick(false); const t = ta.current; const at = t?.selectionStart ?? value.length; set(`${value.slice(0, at)}\n\n![${m.alt || "Describe this photo"}](${m.url})\n\n${value.slice(at)}`); }} />}
    </div>
  );
}

function ImageField({ id, value, set }: { id: string; value: string; set: Set }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="imgf">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {value ? <img src={value} alt="" /> : <span className="imgf-none">No photo</span>}
      <div><button type="button" id={id} className="b" onClick={() => setOpen(true)}>{value ? "Change photo" : "Choose photo"}</button>{value && <button type="button" className="b quiet" onClick={() => set("")}>Remove</button>}</div>
      {open && <MediaPicker onClose={() => setOpen(false)} onPick={(m) => { set(m.url); setOpen(false); }} />}
    </div>
  );
}

function Input({ f, value, set, error, prefix, locked }: { f: Field; value: any; set: Set; error?: string; prefix: string; locked?: boolean }) {
  const id = `${prefix}${f.name}`;
  if (f.type === "boolean") return <div className="af wide"><label className="tog"><input type="checkbox" role="switch" checked={!!value} onChange={(e) => set(e.target.checked)} /><i /><span>{f.label}{f.help && <small>{f.help}</small>}</span></label></div>;
  const v = value ?? "";
  const p = { id, "aria-invalid": !!error, "aria-describedby": error || f.help ? `${id}-h` : undefined };
  const wide = f.wide || ["textarea", "markdown", "list", "lines", "images"].includes(f.type);
  let el: React.ReactNode;
  if (f.type === "markdown") el = <Markdown id={id} value={v} set={set} />;
  else if (f.type === "textarea") el = <textarea {...p} rows={3} value={v} onChange={(e) => set(e.target.value)} />;
  else if (f.type === "lines") el = <textarea {...p} rows={Math.max(4, (value ?? []).length + 1)} value={(value ?? []).join("\n")} onChange={(e) => set(e.target.value.split("\n"))} />;
  else if (f.type === "select") el = <select {...p} value={v} onChange={(e) => set(e.target.value)}>{!f.options!.some(([k]) => k === v) && <option value={v}>{v || "Choose"}</option>}{f.options!.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>;
  else if (f.type === "image") el = <ImageField id={id} value={v} set={set} />;
  else if (f.type === "images") el = <Images value={value ?? []} set={set} />;
  else if (f.type === "list") el = <List f={f} value={value ?? []} set={set} prefix={`${id}-`} />;
  else el = <input {...p} type={f.type === "date" ? "date" : f.type === "number" ? "number" : "text"} value={v} disabled={locked} inputMode={f.type === "url" ? "url" : undefined} onChange={(e) => set(e.target.value)} />;
  return <div className={`af ${wide ? "wide" : ""}`}><label htmlFor={id}>{f.label}</label>{el}{(error || f.help) && <p id={`${id}-h`} className={error ? "aerr" : "ahelp"}>{error || (locked ? "The site needs this address, so it can’t change." : f.help)}</p>}</div>;
}
function Images({ value, set }: { value: string[]; set: Set }) {
  const [open, setOpen] = useState(false);
  return <div><ul className="imgs">{value.map((u, i) => <li key={u + i}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={u} alt={`Photo ${i + 1}`} /><button type="button" className="b quiet" onClick={() => set(value.filter((_, k) => k !== i))}>Remove</button></li>)}</ul><button type="button" className="b" onClick={() => setOpen(true)}>Add photo</button>{open && <MediaPicker onClose={() => setOpen(false)} onPick={(m) => { set([...value, m.url]); setOpen(false); }} />}</div>;
}
function List({ f, value, set, prefix }: { f: Field; value: any[]; set: Set; prefix: string }) {
  const move = (i: number, d: number) => { const n = [...value]; [n[i], n[i + d]] = [n[i + d], n[i]]; set(n); };
  return (
    <div className="lst">{value.map((row, i) => (
      <fieldset key={i}><legend className="sr">Item {i + 1}</legend>
        {f.fields!.map((x) => <Input key={x.name} f={x} prefix={`${prefix}${i}-`} value={row[x.name]} set={(v) => set(value.map((r, k) => (k === i ? { ...r, [x.name]: v } : r)))} />)}
        <div className="lst-b"><button type="button" className="b quiet" disabled={!i} onClick={() => move(i, -1)}>Move up</button><button type="button" className="b quiet" disabled={i === value.length - 1} onClick={() => move(i, 1)}>Move down</button><button type="button" className="b quiet red" onClick={() => set(value.filter((_, k) => k !== i))}>Remove</button></div>
      </fieldset>))}
      <button type="button" className="b" onClick={() => set([...value, {}])}>Add another</button></div>
  );
}

const Count = ({ n, min, max }: { n: number; min: number; max: number }) => <span className={`count ${n > max ? "over" : n >= min ? "good" : ""}`}>{n} of {max}</span>;
function SeoPanel({ seo, set, base, suffix, url }: { seo: any; set: Set; base: { title: string; description: string }; suffix: string; url: string }) {
  const title = seo.title || `${base.title}${suffix}`, desc = seo.description || base.description;
  const key = (seo.keyphrase ?? "").toLowerCase().trim();
  const up = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set({ ...seo, [k]: e.target.value });
  const [img, setImg] = useState(false);
  return (
    <section className="card"><h2>Search and sharing</h2>
      <div className="serp" aria-label="How this may look on Google"><p className="serp-u">{url}</p><p className="serp-t">{title.length > 62 ? `${title.slice(0, 60)}…` : title}</p><p className="serp-d">{desc.length > 160 ? `${desc.slice(0, 157)}…` : desc || "Add a description to control this text."}</p></div>
      <div className="agrid">
        <div className="af wide"><label htmlFor="seo-t">Search title <Count n={title.length} min={30} max={60} /></label><input id="seo-t" value={seo.title ?? ""} placeholder={`${base.title}${suffix}`} onChange={up("title")} /></div>
        <div className="af wide"><label htmlFor="seo-d">Search description <Count n={desc.length} min={110} max={160} /></label><textarea id="seo-d" rows={3} value={seo.description ?? ""} placeholder={base.description} onChange={up("description")} /></div>
        <div className="af"><label htmlFor="seo-k">Target phrase</label><input id="seo-k" value={seo.keyphrase ?? ""} onChange={up("keyphrase")} /><p className="ahelp">{key ? `${title.toLowerCase().includes(key) ? "In the title" : "Missing from the title"}. ${desc.toLowerCase().includes(key) ? "In the description" : "Missing from the description"}.` : "What someone would type into Google to find this page."}</p></div>
        <div className="af"><label htmlFor="seo-c">Canonical link</label><input id="seo-c" value={seo.canonical ?? ""} onChange={up("canonical")} /><p className="ahelp">Leave empty unless this page copies another one.</p></div>
        <div className="af wide"><span className="lbl">Share image</span><div className="imgf">{/* eslint-disable-next-line @next/next/no-img-element */}{seo.image ? <img src={seo.image} alt="" /> : <span className="imgf-none">Uses the page photo</span>}<div><button type="button" className="b" onClick={() => setImg(true)}>Choose</button>{seo.image && <button type="button" className="b quiet" onClick={() => set({ ...seo, image: "" })}>Remove</button>}</div></div></div>
        <div className="af wide"><label className="tog"><input type="checkbox" role="switch" checked={!!seo.noindex} onChange={(e) => set({ ...seo, noindex: e.target.checked })} /><i /><span>Hide from search engines</span></label></div>
      </div>
      {img && <MediaPicker onClose={() => setImg(false)} onPick={(m) => { set({ ...seo, image: m.url }); setImg(false); }} />}
    </section>
  );
}

type Props = { kind: "doc" | "single"; name: string; id: string | null; one?: string; sections: { title: string; fields: Field[] }[]; initial: any; seo?: boolean; suffix: string; site: string; prefix?: string; titleField?: string; view?: string; lockSlug?: boolean; canDelete?: boolean };
export default function Editor(p: Props) {
  const router = useRouter();
  const [d, setD] = useState<any>(p.initial);
  const [r, setR] = useState<Result>({});
  const [dirty, setDirty] = useState(false);
  const [busy, go] = useTransition();
  const [ask, setAsk] = useState(false);
  const put = (k: string) => (v: any) => { setD((x: any) => ({ ...x, [k]: v })); setDirty(true); setR({}); };
  const submit = () => go(async () => {
    try {
      const res = p.kind === "doc" ? await saveDoc(p.name, p.id, d) : await saveSingle(p.name, d);
      setR(res);
      if (res.ok) { setDirty(false); if (p.kind === "doc" && !p.id) router.replace(`/admin/c/${p.name}/${res.id}/`); router.refresh(); }
      else if (res.errors) requestAnimationFrame(() => (document.querySelector("[aria-invalid=true]") as HTMLElement)?.focus());
    } catch { setR({ message: "Not saved. Check your connection and try again." }); }
  });
  const latest = useRef(submit); latest.current = submit;
  useEffect(() => {
    const leave = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault(); };
    const key = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key === "s") { e.preventDefault(); latest.current(); } };
    addEventListener("beforeunload", leave); addEventListener("keydown", key);
    return () => { removeEventListener("beforeunload", leave); removeEventListener("keydown", key); };
  }, [dirty]);
  const slug = d.slug || "";
  const url = p.kind === "doc" ? `${p.site}${p.prefix ?? "/"}${slug ? `${slug}/` : ""}` : `${p.site}/`;
  return (
    <form className="edit" onSubmit={(e) => { e.preventDefault(); submit(); }} noValidate>
      {p.sections.map((s) => <section className="card" key={s.title}>{s.title && <h2>{s.title}</h2>}<div className="agrid">{s.fields.map((f) => <Input key={f.name} f={f} prefix="i-" value={d[f.name]} set={put(f.name)} error={r.errors?.[f.name]} locked={f.type === "slug" && p.lockSlug} />)}</div></section>)}
      {p.seo && <SeoPanel seo={d.seo ?? {}} set={put("seo")} suffix={p.suffix} url={url} base={{ title: d[p.titleField ?? "title"] ?? "", description: d.summary || d.excerpt || d.intro || d.heroText || "" }} />}
      <div className="savebar" role="status">
        <p className={r.message ? "aerr" : ""}>{r.message ?? (busy ? "Saving…" : dirty ? "You have unsaved changes" : r.ok ? "Saved. It’s live now." : "")}</p>
        {p.canDelete && p.id && (ask ? <span className="ask">Delete this for good? <button type="button" className="b red" onClick={() => go(async () => { const x = await deleteDoc(p.name, p.id!); if (x.ok) { setDirty(false); router.push(`/admin/c/${p.name}/`); router.refresh(); } else { setR(x); setAsk(false); } })}>Delete</button><button type="button" className="b quiet" onClick={() => setAsk(false)}>Keep it</button></span> : <button type="button" className="b quiet red" onClick={() => setAsk(true)}>Delete</button>)}
        {p.view && p.id && d.published !== false && <Link className="b quiet" href={p.view} target="_blank">View on site</Link>}
        <button className="b main" disabled={busy}>Save</button>
      </div>
    </form>
  );
}
