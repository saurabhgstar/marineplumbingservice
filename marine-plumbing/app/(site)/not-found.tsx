import Link from "next/link";
import { getSite } from "@/lib/store";
import { tel } from "@/lib/util";
export default async function NotFound() {
  const s = await getSite();
  return <div className="lost"><div className="wrap"><h1>This pipe goes nowhere</h1><p className="lead">The page you wanted has moved or never existed.</p><div className="actions"><Link className="btn big" href="/">Go to the home page</Link><Link className="btn big ghost" href="/services/">See our services</Link></div><p>Or call us at <a href={tel(s.phone)}>{s.phone}</a>.</p></div></div>;
}
