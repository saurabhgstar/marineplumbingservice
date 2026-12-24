import { currentUser } from "@/lib/auth";
import { getLeads } from "@/lib/store";
/* Spreadsheet download. Cells that start like a formula are quoted so Excel won't run them. */
const cell = (v: unknown) => { let s = String(v ?? ""); if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; return `"${s.replace(/"/g, '""')}"`; };
export async function GET() {
  if (!(await currentUser())) return new Response("Sign in first.", { status: 401 });
  const head = ["Received", "Status", "First name", "Last name", "Phone", "Email", "Street", "City", "Zip", "Topic", "Issue", "Consent", "Page", "Notes"];
  const rows = (await getLeads()).map((l) => [l.createdAt, l.status, l.firstName, l.lastName, l.phone, l.email, l.street, l.city, l.zip, l.topic, l.issue, l.consent ? "yes" : "no", l.page, l.notes]);
  return new Response("\ufeff" + [head, ...rows].map((r) => r.map(cell).join(",")).join("\r\n"), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="service-requests-${new Date().toISOString().slice(0, 10)}.csv"` } });
}
