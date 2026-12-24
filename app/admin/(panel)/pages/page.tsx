import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { pageTree, type Node } from "@/lib/tree";

function Row({ n, sub }: { n: Node; sub?: boolean }) {
  return (
    <div className={`pg ${sub ? "sub" : ""}`}>
      <div className="pg-t"><Link href={n.edit}>{n.title}</Link><small>{n.path}</small></div>
      <div className="pg-s">{n.hidden && <span className="tag">Hidden</span>}{n.noindex && <span className="tag">Not on Google</span>}{!n.inMenu && !n.hidden && <span className="tag">Not in a menu</span>}{n.score !== undefined && !n.hidden && <Link href="/admin/seo/" className={`score ${n.score >= 90 ? "hi" : n.score < 60 ? "lo" : ""}`} title="SEO score out of 100">{n.score}</Link>}</div>
      <div className="pg-a">{n.more && <Link href={n.more.href}>{n.more.label}</Link>}{n.add && <Link href={n.add.href}>{n.add.label}</Link>}<Link href={n.edit}>Edit</Link>{!n.hidden && <Link href={n.path} target="_blank">View</Link>}</div>
    </div>
  );
}
export default async function Pages() {
  await requireUser();
  const tree = await pageTree();
  const total = tree.reduce((a, n) => a + 1 + n.kids.length, 0);
  return (
    <>
      <div className="top"><div><h1>All pages</h1><p>{total} pages. Subpages are listed under the page they belong to.</p></div><Link className="b main" href="/admin/c/pages/new/">Add page</Link></div>
      <div className="tree">{tree.map((n) => n.kids.length ? <details open key={n.key}><summary><Row n={n} /></summary>{n.kids.map((k) => <Row key={k.key} n={k} sub />)}</details> : <Row key={n.key} n={n} />)}</div>
    </>
  );
}
