import Link from "next/link";
import { notFound } from "next/navigation";
import { LeadPanel } from "@/components/admin/Bits";
import { requireUser } from "@/lib/auth";
import { get } from "@/lib/store";
import { tel } from "@/lib/util";
export default async function LeadPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const l = (await get("leads", (await params).id)) as any;
  if (!l) notFound();
  const at = new Date(l.createdAt).toLocaleString("en-US", { dateStyle: "full", timeStyle: "short", timeZone: "America/New_York" });
  const addr = [l.street, l.city, l.zip].filter(Boolean).join(", ");
  return (
    <>
      <div className="top"><div><h1>{l.firstName} {l.lastName}</h1><p>Received {at}</p></div><Link className="b" href="/admin/leads/">All requests</Link></div>
      <div className="cols"><section className="card"><h2>Request</h2><dl className="facts">{l.topic && <><dt>Needs help with</dt><dd>{l.topic}</dd></>}{l.issue && <><dt>Details</dt><dd>{l.issue}</dd></>}<dt>Phone</dt><dd><a href={tel(l.phone)}>{l.phone}</a></dd>{l.email && <><dt>Email</dt><dd><a href={`mailto:${l.email}`}>{l.email}</a></dd></>}{addr && <><dt>Address</dt><dd><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addr)}`} target="_blank" rel="noopener">{addr}</a></dd></>}<dt>Texts and calls</dt><dd>{l.consent ? `Agreed on ${String(l.consentAt).slice(0, 10)}` : "Did not agree to automated messages"}</dd><dt>Sent from</dt><dd>{l.page || "/"}</dd></dl></section>
        <LeadPanel id={l.id} status={l.status} notes={l.notes ?? ""} /></div>
    </>
  );
}
