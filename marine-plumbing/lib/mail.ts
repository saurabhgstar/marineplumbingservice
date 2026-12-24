import "server-only";
import type { Lead } from "./types";
import { getSite } from "./store";
import { siteUrl } from "./util";

/* Sends the request by email when SMTP is set up. The request is already saved, so a failure here loses nothing. */
export async function mailLead(lead: Lead, id: string) {
  const { SMTP_HOST, SMTP_PORT = "465", SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env;
  const site = await getSite();
  if (!SMTP_HOST || !site.notifyEmail) return;
  const { createTransport } = await import("nodemailer");
  const line = (s: string) => s.replace(/[\r\n]+/g, " ");
  await createTransport({ host: SMTP_HOST, port: Number(SMTP_PORT), secure: SMTP_PORT === "465", auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined }).sendMail({
    from: SMTP_FROM || SMTP_USER,
    to: site.notifyEmail,
    replyTo: lead.email ? line(lead.email) : undefined,
    subject: `Service request: ${line(`${lead.firstName} ${lead.lastName}`)}${lead.city ? `, ${line(lead.city)}` : ""}`,
    text: [
      `${lead.firstName} ${lead.lastName}`, lead.phone, lead.email, `${lead.street}, ${lead.city} ${lead.zip}`, "", lead.topic ?? "", lead.issue, "",
      `Agreed to texts and calls: ${lead.consent ? "yes" : "no"}`, `Sent from: ${lead.page || "/"}`, `Open in dashboard: ${siteUrl()}/admin/leads/${id}/`,
    ].join("\n"),
  });
}
