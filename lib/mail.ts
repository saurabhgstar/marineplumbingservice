import "server-only";
import type { Form, Lead } from "./types";
import { unlock } from "./secret";
import { getForm } from "./store";
import { siteUrl } from "./util";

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

/* The request is already saved when this runs, so a failure here loses nothing. */
export async function mailLead(lead: Lead, id: string) {
  const f = await getForm();
  const a = await account(f);
  if (!a) return;
  const name = `${lead.firstName} ${lead.lastName}`.trim(), to = emails(f.notifyEmail);
  if (to.length) await a.mail.sendMail({
    from: a.from, to, replyTo: lead.email ? line(lead.email) : undefined,
    subject: line(`${f.subject || "Service request"}: ${name}${lead.topic ? `, ${lead.topic}` : ""}${lead.city ? `, ${lead.city}` : ""}`),
    text: [name, lead.phone, lead.email, [lead.street, lead.city, lead.zip].filter(Boolean).join(", "), "", lead.topic && `Needs help with: ${lead.topic}`, lead.issue, "", `Agreed to texts and calls: ${lead.consent ? "yes" : "no"}`, `Sent from: ${lead.page || "/"}`, `Open in dashboard: ${siteUrl()}/admin/leads/${id}/`].filter((x) => x !== undefined).join("\n"),
  });
  // Fixed wording only, so the form can't be used to send someone else's text to a stranger.
  if (f.replyOn && emails(lead.email).length === 1) await a.mail.sendMail({ from: a.from, to: line(lead.email), replyTo: to[0], subject: line(f.replySubject || "We got your request"), text: f.replyText || "" });
}
export async function mailTest(to: string) {
  const a = await account(await getForm());
  if (!a) throw new Error("Add your email account below and save first.");
  await a.mail.sendMail({ from: a.from, to, subject: "Test from your website", text: `Email from ${siteUrl()} works. New service requests will arrive like this.` });
}
