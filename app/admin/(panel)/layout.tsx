import Link from "next/link";
import { Side } from "@/components/admin/Bits";
import { requireUser } from "@/lib/auth";
import { getLeads, list } from "@/lib/store";
import { logout } from "../actions";
export default async function Panel({ children }: { children: React.ReactNode }) {
  const u = await requireUser(), admin = u.role === "admin";
  const [leads, pages] = await Promise.all([getLeads(), list<any>("pages")]);
  const fresh = leads.filter((l) => l.status === "new").length;
  const blog = pages.find((p) => p.slug === "blog");
  const c = (name: string, label: string) => ({ label, href: `/admin/c/${name}/` }), s = (name: string, label: string) => ({ label, href: `/admin/s/${name}/` });
  const groups = [
    { title: "Daily", links: [{ label: "Overview", href: "/admin/" }, { label: "Service requests", href: "/admin/leads/", n: fresh }] },
    { title: "Pages", links: [{ label: "All pages", href: "/admin/pages/" }, s("home", "Home page"), c("services", "Services"), c("areas", "Service areas"), c("projects", "Projects"), c("gallery", "Gallery"), c("resources", "Resources"), c("reviews", "Reviews"), c("team", "Team")] },
    { title: "Blog", links: [c("posts", "Articles"), { label: "Add article", href: "/admin/c/posts/new/" }, ...(blog ? [{ label: "Blog page", href: `/admin/c/pages/${blog.id}/` }] : [])] },
    { title: "Design", links: [s("menu", "Menus"), s("labels", "Small headings"), ...(admin ? [s("branding", "Logo and colors"), s("code", "Custom code")] : []), { label: "Files", href: "/admin/media/" }] },
    { title: "SEO", links: [{ label: "SEO check", href: "/admin/seo/" }, ...(admin ? [s("seo", "SEO settings")] : [])] },
    { title: "Settings", links: [...(admin ? [s("form", "Contact form"), s("site", "Business details"), { label: "Import", href: "/admin/import/" }] : []), { label: admin ? "People and password" : "Your password", href: "/admin/users/" }] },
  ];
  return <div className="adm"><aside><div className="brand">{/* eslint-disable-next-line @next/next/no-img-element */}<Link href="/admin/"><img src="/images/logo-white.png" alt="Dashboard home" /></Link></div><Side groups={groups} /></aside><main><div className="top" style={{ justifyContent: "flex-end", marginBottom: 6 }}><a className="b quiet" href="/" target="_blank">View website</a><form action={logout}><button className="b quiet">Sign out</button></form></div>{children}</main></div>;
}
