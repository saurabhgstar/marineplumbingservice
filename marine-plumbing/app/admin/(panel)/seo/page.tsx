import Link from "next/link";
import { Redirects } from "@/components/admin/Bits";
import { audit } from "@/lib/audit";
import { requireUser } from "@/lib/auth";
import { getRedirects } from "@/lib/store";
export default async function SeoPage() {
  const u = await requireUser();
  const [{ rows, site }, redirects] = await Promise.all([audit(), getRedirects()]);
  const sorted = [...rows].sort((a, b) => a.score - b.score);
  return (
    <>
      <div className="top"><div><h1>SEO check</h1><p>Every page, checked for the basics that affect search results. Lowest scores first.</p></div><Link className="b" href="/sitemap.xml" target="_blank">View sitemap</Link></div>
      {!!site.length && <section className="card"><h2>Whole site</h2><ul className="iss">{site.map((i) => <li key={i.text} className={i.level}>{i.text}</li>)}</ul></section>}
      <section className="card"><h2>Pages</h2><div className="scroll"><table><thead><tr><th>Score</th><th>Page</th><th>What to do</th><th><span className="sr">Edit</span></th></tr></thead><tbody>{sorted.map((r) => <tr key={r.path}><td><span className={`score ${r.score >= 90 ? "hi" : r.score < 60 ? "lo" : ""}`}>{r.score}</span></td><td>{r.label}<small>{r.path}</small></td><td>{r.issues.length ? <ul className="iss">{r.issues.map((i) => <li key={i.text} className={i.level}>{i.text}</li>)}</ul> : "Looks good"}</td><td><Link href={r.edit}>Edit</Link></td></tr>)}</tbody></table></div></section>
      {u.role === "admin" && <Redirects items={redirects.map(({ id, from, to }) => ({ id, from, to }))} />}
    </>
  );
}
