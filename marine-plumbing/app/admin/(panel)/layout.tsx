import Link from "next/link";
import { Side } from "@/components/admin/Bits";
import { requireUser } from "@/lib/auth";
import { collections } from "@/lib/schema";
import { getLeads } from "@/lib/store";
import { logout } from "../actions";
export default async function Panel({ children }: { children: React.ReactNode }) {
  const u = await requireUser();
  const fresh = (await getLeads()).filter((l) => l.status === "new").length;
  const group = (g: string) => collections.filter((c) => c.group === g).map((c) => ({ label: c.label, href: `/admin/c/${c.name}/` }));
  const groups = [
    { title: "Daily", links: [{ label: "Overview", href: "/admin/" }, { label: "Service requests", href: "/admin/leads/", n: fresh }] },
    { title: "Website", links: [{ label: "Home page", href: "/admin/s/home/" }, ...group("Content"), ...group("People and proof"), { label: "Files", href: "/admin/media/" }] },
    { title: "Search", links: [{ label: "SEO check", href: "/admin/seo/" }, ...(u.role === "admin" ? [{ label: "SEO settings", href: "/admin/s/seo/" }] : [])] },
    { title: "Setup", links: [...(u.role === "admin" ? [{ label: "Business details", href: "/admin/s/site/" }, { label: "Import", href: "/admin/import/" }] : []), { label: u.role === "admin" ? "People and password" : "Your password", href: "/admin/users/" }] },
  ];
  return <div className="adm"><aside><div className="brand">{/* eslint-disable-next-line @next/next/no-img-element */}<Link href="/admin/"><img src="/images/logo-white.png" alt="Dashboard home" /></Link></div><Side groups={groups} /></aside><main><div className="top" style={{ justifyContent: "flex-end", marginBottom: 6 }}><Link className="b quiet" href="/" target="_blank">View website</Link><form action={logout}><button className="b quiet">Sign out</button></form></div>{children}</main></div>;
}
