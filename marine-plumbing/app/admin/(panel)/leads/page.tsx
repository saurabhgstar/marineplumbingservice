import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { STATUS_LABEL } from "@/lib/status";
import { getLeads } from "@/lib/store";
import type { LeadStatus } from "@/lib/types";
export default async function Leads({ searchParams }: { searchParams: Promise<{ s?: string; q?: string }> }) {
  await requireUser();
  const { s, q = "" } = await searchParams;
  const all = await getLeads();
  const rows = all.filter((l) => (s ? l.status === s : l.status !== "spam") && `${l.firstName} ${l.lastName} ${l.phone} ${l.email} ${l.city} ${l.issue}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <div className="top"><div><h1>Service requests</h1><p>Everything sent through the website form.</p></div>{/* eslint-disable-next-line @next/next/no-html-link-for-pages */}<a className="b" href="/api/admin/leads/" download>Download spreadsheet</a></div>
      <div className="filters"><Link className="b" href="/admin/leads/" aria-current={!s ? "page" : undefined}>All</Link>{(Object.keys(STATUS_LABEL) as LeadStatus[]).map((k) => <Link key={k} className="b" href={`/admin/leads/?s=${k}`} aria-current={s === k ? "page" : undefined}>{STATUS_LABEL[k]} ({all.filter((l) => l.status === k).length})</Link>)}</div>
      <form className="tools"><input type="search" name="q" defaultValue={q} placeholder="Name, phone, town or problem" aria-label="Search requests" />{s && <input type="hidden" name="s" value={s} />}<button className="b">Search</button></form>
      <section className="card">{rows.length ? <div className="scroll"><table><thead><tr><th>Customer</th><th>Contact</th><th>Problem</th><th>Received</th><th>Status</th></tr></thead><tbody>{rows.map((l) => <tr key={l.id}><td><Link href={`/admin/leads/${l.id}/`}>{l.firstName} {l.lastName}</Link><small>{l.city}</small></td><td>{l.phone}<small>{l.email}</small></td><td>{l.topic}<small>{l.issue.slice(0, 110)}</small></td><td>{new Date(l.createdAt).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "America/New_York" })}</td><td><span className={`st ${l.status}`}>{STATUS_LABEL[l.status]}</span></td></tr>)}</tbody></table></div> : <p>{q || s ? "Nothing matches." : "No requests yet. They’ll appear here as soon as someone fills in the form."}</p>}</section>
    </>
  );
}
