import "server-only";
import type { Form, Lead } from "./types";
import { unlock } from "./secret";
import { mailHtml, mailText, type Look, type Mail } from "./mail-html";
import { getForm, getSite } from "./store";
import { siteUrl, tel } from "./util";

const line = (s = "") => s.replace(/[\r\n]+/g, " ").trim();
export const emails = (s = "") => s.split(/[\s,;]+/).filter((x) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x)).slice(0, 10);

/* Uses the mail account from the dashboard, or the server's SMTP settings if none is entered there. */
async function account(f: Form) {
  const e = process.env;
  const dash = !!f.smtpHost;
  const host = dash ? f.smtpHost : e.SMTP_HOST;
  if (!host) return null;
  const port = Number(dash ? f.smtpPort : e.SMTP_PORT) || 465, user = dash ? f.smtpUser : e.SMTP_USER, pass = dash ? unlock(f.smtpPass) : e.SMTP_PASS;
  const { createTransport } = await import("nodemailer");
  return { from: (dash ? f.smtpFrom || f.smtpUser : e.SMTP_FROM || e.SMTP_USER) || "", mail: createTransport({ host, port, secure: port === 465, requireTLS: port !== 465 && port !== 1025, auth: user ? { user, pass } : undefined, connectionTimeout: 12_000, greetingTimeout: 12_000, socketTimeout: 20_000 }) };
}
export const mailReady = (f: Form) => !!(f.smtpHost || process.env.SMTP_HOST) && emails(f.notifyEmail).length > 0;

async function look(): Promise<Look> {
  const s = await getSite();
  return { name: s.name, address: `${[s.street, s.suite].filter(Boolean).join(", ")}, ${s.city}, ${s.region} ${s.zip}`, phone: s.phone, tel: tel(s.phone), url: siteUrl(), navy: s.colorNavy || "#0f2a4a", red: s.colorRed || "#c8211b" };
}
const both = (l: Look, m: Mail) => ({ html: mailHtml(l, m), text: mailText(l, m) });
/* "Marine Plumbing Service <mail@…>" instead of a bare address. A name typed in the dashboard wins. */
const sender = (from: string, name: string) => (from.includes("<") ? from : { name: line(name), address: from });
const usPhone = (s: string) => { const d = s.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, ""); return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : s; };

/* The request is already saved when this runs, so a failure here loses nothing. */
export async function mailLead(lead: Lead, id: string) {
  const f = await getForm();
  const a = await account(f);
  if (!a) return;
  const l = await look();
  const name = line(`${lead.firstName} ${lead.lastName}`), to = emails(f.notifyEmail), phone = usPhone(lead.phone), first = line(lead.firstName);
  const when = new Date().toLocaleString("en-US", { timeZone: "America/New_York", weekday: "short", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
  const from = sender(a.from, l.name);
  if (to.length) await a.mail.sendMail({
    from, to, replyTo: lead.email ? { name, address: line(lead.email) } : undefined,
    subject: line(`${f.subject || "Service request"}: ${[lead.topic, name, lead.city].filter(Boolean).join(", ")}`),
    ...both(l, {
      title: lead.topic || "New service request",
      intro: `${name} sent a request on ${when}, Eastern time.`,
      preview: [phone, lead.issue].filter(Boolean).join(". ").slice(0, 140),
      quote: { label: `What ${first} wrote`, text: lead.issue },
      rows: [
        { label: "Name", value: name }, { label: "Phone", value: phone, href: tel(lead.phone) }, { label: "Email", value: lead.email, href: `mailto:${lead.email}` },
        { label: "Street", value: lead.street }, { label: "City", value: lead.city }, { label: "Zip code", value: lead.zip },
        { label: "Texts and calls", value: f.showConsent !== false ? (lead.consent ? "Agreed" : "Did not agree") : "" },
      ],
      buttons: [{ label: `Call ${first}`, href: tel(lead.phone), main: true }, { label: "Open in dashboard", href: `${siteUrl()}/admin/leads/${id}/` }],
      note: lead.email ? `Reply to this email to write to ${first}.` : undefined,
    }),
  });
  // Fixed wording only, so the form can't be used to send someone else's text to a stranger.
  if (f.replyOn && emails(lead.email).length === 1) {
    const subject = line(f.replySubject || "We got your request");
    await a.mail.sendMail({ from, to: line(lead.email), replyTo: to[0], subject, ...both(l, { title: subject, text: f.replyText || "", buttons: [{ label: `Call ${l.phone}`, href: l.tel, main: true }] }) });
  }
}
export async function mailTest(to: string) {
  const a = await account(await getForm());
  if (!a) throw new Error("Add your email account below and save first.");
  const l = await look();
  await a.mail.sendMail({ from: sender(a.from, l.name), to, subject: "Test from your website", ...both(l, { title: "Email is working", text: "New service requests from your website will arrive in this inbox.", buttons: [{ label: "Open the dashboard", href: `${siteUrl()}/admin/`, main: true }] }) });
}
