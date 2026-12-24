"use client";
import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { sortDocs } from "@/app/admin/actions";

type R = { id: string; title: string; sub: string; image?: string; hidden: boolean };
export default function DocList({ name, rows, sortable }: { name: string; rows: R[]; sortable?: boolean }) {
  const [list, setList] = useState(rows);
  const [q, setQ] = useState("");
  const [busy, go] = useTransition();
  const from = useRef<number | null>(null);
  const store = (l: R[]) => { setList(l); go(() => sortDocs(name, l.map((x) => x.id))); };
  const shift = (i: number, d: number) => { const j = i + d; if (j < 0 || j >= list.length) return; const n = [...list]; const [x] = n.splice(i, 1); n.splice(j, 0, x); store(n); };
  const drag = sortable && !q;
  return (
    <>
      <div className="tools"><input type="search" placeholder="Search" aria-label="Search this list" value={q} onChange={(e) => setQ(e.target.value)} />{sortable && <span role="status">{busy ? "Saving order…" : "Drag rows to change the order"}</span>}</div>
      <ul className="dl">{list.map((r, i) => (`${r.title} ${r.sub}`.toLowerCase().includes(q.toLowerCase())) && (
        <li key={r.id} draggable={drag} onDragStart={() => (from.current = i)} onDragOver={(e) => drag && e.preventDefault()} onDrop={() => { if (from.current === null || from.current === i) return; const n = [...list]; const [x] = n.splice(from.current, 1); n.splice(i, 0, x); from.current = null; store(n); }}>
          {drag && <span className="grip"><button type="button" aria-label={`Move ${r.title} up`} onClick={() => shift(i, -1)} disabled={!i}>▲</button><button type="button" aria-label={`Move ${r.title} down`} onClick={() => shift(i, 1)} disabled={i === list.length - 1}>▼</button></span>}
          {r.image !== undefined && (r.image ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={r.image} alt="" loading="lazy" /> : <span className="dl-none" />)}
          <Link href={`/admin/c/${name}/${r.id}/`}><b>{r.title || "Untitled"}</b>{r.sub && <small>{r.sub}</small>}</Link>
          {r.hidden && <span className="tag">Hidden</span>}
        </li>))}</ul>
    </>
  );
}
