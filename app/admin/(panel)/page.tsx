import Link from "next/link";
import { STATUS_LABEL } from "@/lib/status";
import { mailReady } from "@/lib/mail";
import { audit } from "@/lib/audit";
import { requireUser } from "@/lib/auth";
import { googleOn } from "@/lib/google";
import { pending } from "@/lib/importer";
import { getForm, getLeads, getPosts, getReviews, getSite, list } from "@/lib/store";
export default async function Overview() {
  const u = await requireUser();
  const [leads, a, waiting, reviews, projects, site, posts, form] = await Promise.all([getLeads(), audit(), pending(), getReviews(), list("projects"), getSite(), getPosts(), getForm()]);
  const month = new Date(Date.now() - 30 * 864e5).toISOString();
  const real = leads.filter((l) => l.status !== "spam");
  const score = Math.round(a.rows.reduce((n, r) => n + r.score, 0) / a.rows.length);
  const todo = [
    waiting.length && ["Copy photos and files from the old website", "/admin/import/"], !mailReady(form) && ["Set up email for new requests", "/admin/s/form/"], !googleOn() && !site.elfsightGoogle && !reviews.length && ["Connect live reviews, or add a few by hand", "/admin/s/site/"], !site.realworkUrl && ["Connect the RealWork job map", "/admin/s/site/"],
    !projects.length && ["Add your first project", "/admin/c/projects/"], !site.hours && ["Add opening hours", "/admin/s/site/"], !site.financingUrl && ["Add the financing application link", "/admin/s/site/"],
    ...a.site.map((s) => [s.text, "/admin/seo/"]),
  ].filter(Boolean) as [string, string][];
  return (
    <>
      <div className="top"><h1>Hello, {u.name}</h1></div>
      <div className="kpis">
        <Link href="/admin/leads/?s=new"><b>{real.filter((l) => l.status === "new").length}</b><span>new requests</span></Link>
        <Link href="/admin/leads/"><b>{real.filter((l) => l.createdAt > month).length}</b><span>requests in 30 days</span></Link>
        <Link href="/admin/seo/"><b>{score}</b><span>average SEO score out of 100</span></Link>
        <Link href="/admin/c/posts/"><b>{posts.length}</b><span>published articles</span></Link>
      </div>
      <div className="cols">
        <section className="card"><h2>Latest requests</h2>{real.length ? <div className="scroll"><table><tbody>{real.slice(0, 6).map((l) => <tr key={l.id}><td><Link href={`/admin/leads/${l.id}/`}>{l.firstName} {l.lastName}</Link><small>{[l.topic, l.issue].filter(Boolean).join(": ").slice(0, 80)}</small></td><td>{new Date(l.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "America/New_York" })}</td><td><span className={`st ${l.status}`}>{STATUS_LABEL[l.status]}</span></td></tr>)}</tbody></table></div> : <p>No requests yet. They’ll appear here as soon as someone fills in the form.</p>}</section>
        {!!todo.length && <section className="card"><h2>Left to set up</h2><ul className="todo">{todo.map(([t, h]) => <li key={t}><Link href={h}>{t}</Link></li>)}</ul></section>}
      </div>
    </>
  );
}
