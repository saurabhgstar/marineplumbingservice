"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { deleteMedia, updateMedia } from "@/app/admin/actions";

export type M = { id: string; filename: string; alt: string; mime: string; width?: number; height?: number; size: number; url: string };
const BUILT_IN = ["crew", "nick-marine", "van-crew", "basement-tankless", "outdoor-tankless-install", "outdoor-tankless-gas-meter", "twin-tankless-pex", "twin-water-heaters", "walk-in-shower", "water-filtration-and-heater"].map((n) => ({ id: n, filename: `${n}.jpg`, alt: "", mime: "image/jpeg", size: 0, url: `/images/${n}.jpg` }));

export function Library({ onPick, manage }: { onPick?: (m: M) => void; manage?: boolean }) {
  const [items, setItems] = useState<M[] | null>(null);
  const [msg, setMsg] = useState("");
  const [q, setQ] = useState("");
  const [over, setOver] = useState(false);
  const inp = useRef<HTMLInputElement>(null);
  const load = useCallback(async () => { try { const r = await fetch("/api/admin/media/"); const j = await r.json(); if (!r.ok) throw new Error(j.message); setItems(j.map((m: M) => ({ ...m, url: `/media/${m.id}` }))); } catch (e: any) { setMsg(e.message); setItems([]); } }, []);
  useEffect(() => { load(); }, [load]);
  const upload = async (files: FileList | File[]) => {
    const all = [...files]; let bad = "";
    for (const [i, f] of all.entries()) { setMsg(`Uploading ${i + 1} of ${all.length}…`); const b = new FormData(); b.append("file", f); try { const r = await fetch("/api/admin/media/", { method: "POST", body: b }); if (!r.ok) bad = `${f.name}: ${(await r.json()).message}`; } catch { bad = `${f.name} didn’t upload. Check your connection.`; } }
    setMsg(bad || (all.length === 1 ? "Uploaded" : `${all.length} files uploaded`)); load();
  };
  const shown: M[] = [...(items ?? []), ...(manage ? [] : BUILT_IN)].filter((m) => (manage || m.mime.startsWith("image/")) && `${m.filename} ${m.alt}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className={`lib ${over ? "over" : ""}`} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); upload(e.dataTransfer.files); }}>
      <div className="lib-top"><button type="button" className="b main" onClick={() => inp.current?.click()}>Upload files</button><input ref={inp} type="file" multiple hidden accept="image/*,.pdf,.mp3" onChange={(e) => { if (e.target.files?.length) upload(e.target.files); e.target.value = ""; }} /><input type="search" placeholder="Search files" aria-label="Search files" value={q} onChange={(e) => setQ(e.target.value)} /><span role="status">{msg || "Or drop files here"}</span></div>
      {items && !shown.length && <p className="empty">{q ? "Nothing matches that search." : "No files yet. Upload your first photo."}</p>}
      <ul className="lib-grid">{shown.map((m) => (
        <li key={m.id}>
          {onPick ? <button type="button" onClick={() => onPick(m)} aria-label={`Use ${m.alt || m.filename}`}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={m.url} alt="" loading="lazy" /></button>
            : m.mime.startsWith("image/") ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={m.url} alt={m.alt} loading="lazy" /> : <a href={m.url} target="_blank" className="lib-file">{m.filename.split(".").pop()?.toUpperCase()}</a>}
          {manage && <div className="lib-meta"><b title={m.filename}>{m.filename}</b><small>{m.width ? `${m.width} × ${m.height}, ` : ""}{Math.max(1, Math.round(m.size / 1024))} KB</small><input defaultValue={m.alt} placeholder="Describe this file" aria-label={`Description of ${m.filename}`} onBlur={(e) => { if (e.target.value !== m.alt) updateMedia(m.id, e.target.value).then(() => setMsg("Description saved")); }} /><span><button type="button" className="b quiet" onClick={() => navigator.clipboard.writeText(m.url).then(() => setMsg("Link copied"))}>Copy link</button><button type="button" className="b quiet red" onClick={async () => { if (!confirm(`Delete ${m.filename} for good?`)) return; const r = await deleteMedia(m.id); setMsg(r.message ?? "Deleted"); load(); }}>Delete</button></span></div>}
        </li>))}</ul>
    </div>
  );
}
export default function MediaPicker({ onPick, onClose }: { onPick: (m: M) => void; onClose: () => void }) {
  const d = useRef<HTMLDialogElement>(null);
  useEffect(() => { d.current?.showModal(); }, []);
  return <dialog ref={d} className="pick-d" onClose={onClose} aria-label="Choose a photo"><header><h2>Choose a photo</h2><button type="button" className="b quiet" onClick={() => d.current?.close()}>Close</button></header><Library onPick={onPick} /></dialog>;
}
