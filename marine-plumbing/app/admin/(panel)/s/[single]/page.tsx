import { notFound } from "next/navigation";
import { MailTest } from "@/components/admin/Bits";
import Editor from "@/components/admin/Editor";
import { requireUser } from "@/lib/auth";
import { emails, mailReady } from "@/lib/mail";
import { single, type Field } from "@/lib/schema";
import { getForm, getSeo, list } from "@/lib/store";
import { linkChoices } from "@/lib/tree";
import { siteUrl } from "@/lib/util";
export default async function SinglePage({ params }: { params: Promise<{ single: string }> }) {
  const s = single((await params).single); if (!s) notFound();
  const me = await requireUser(s.editors ? undefined : "admin");
  const doc = s.doc ?? s.name;
  const d = { ...((await list<any>(doc))[0] ?? {}) };
  const links = s.name === "menu" ? await linkChoices() : [];
  const ready = (f: Field): Field => ({ ...f, ...(f.type === "link" ? { suggest: links, help: f.help ?? "Start typing a page name, or paste a full link." } : {}), ...(f.type === "password" && d[f.name] ? { help: "saved" } : {}), fields: f.fields?.map(ready) });
  const sections = s.sections.map((x) => ({ ...x, fields: x.fields.map(ready) }));
  // Never send a saved password to the browser, not even the encrypted one.
  const mine = new Set(s.sections.flatMap((x) => x.fields.map((f) => f.name))), secret = new Set(s.sections.flatMap((x) => x.fields.filter((f) => f.type === "password").map((f) => f.name)));
  const initial = Object.fromEntries(Object.entries(d).filter(([k]) => mine.has(k) || k === "seo").map(([k, v]) => [k, secret.has(k) ? "" : v]));
  const form = s.name === "form" ? await getForm() : null;
  return <><div className="top"><div><h1>{s.label}</h1><p>{s.about}</p></div></div>{form && <MailTest ready={mailReady(form)} to={emails(form.notifyEmail)[0] ?? me.email} />}<Editor key={s.name} kind="single" name={s.name} id={s.name} sections={sections} initial={initial} seo={s.seo} suffix={(await getSeo()).titleSuffix} site={siteUrl()} titleField="heroTitle" view={s.view} /></>;
}
