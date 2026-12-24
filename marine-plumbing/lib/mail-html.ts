/* HTML emails. Tables and inline styles only, because Gmail and Outlook ignore most other CSS. */
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const lines = (s: string) => esc(s.trim()).replace(/\r?\n/g, "<br>");
const FONT = "font-family:Arial,Helvetica,sans-serif;";
export type Look = { name: string; address: string; phone: string; tel: string; url: string; navy: string; red: string };
export type Button = { label: string; href: string; main?: boolean };
export type Mail = { title: string; intro?: string; preview?: string; rows?: { label: string; value?: string; href?: string }[]; quote?: { label: string; text: string }; text?: string; buttons?: Button[]; note?: string };

export function mailHtml(l: Look, m: Mail) {
  const rows = (m.rows ?? []).filter((r) => r.value?.trim());
  const cell = (r: { label: string; value?: string; href?: string }, i: number) => `<tr><td width="130" valign="top" style="${FONT}font-size:14px;line-height:22px;color:#5a6b7b;padding:11px 12px 11px 0;${i ? "border-top:1px solid #e3eaf0;" : ""}">${esc(r.label)}</td><td valign="top" style="${FONT}font-size:16px;line-height:22px;color:#17222e;padding:11px 0;word-break:break-word;${i ? "border-top:1px solid #e3eaf0;" : ""}">${r.href ? `<a href="${esc(r.href)}" style="color:#1f6fc4;">${esc(r.value)}</a>` : lines(r.value!)}</td></tr>`;
  const button = (b: Button) => `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="display:inline-block;margin:0 10px 10px 0;"><tr><td bgcolor="${b.main ? l.red : "#ffffff"}" style="border-radius:4px;border:1px solid ${b.main ? l.red : "#9fb0bf"};"><a href="${esc(b.href)}" style="${FONT}display:inline-block;padding:12px 18px;font-size:16px;line-height:20px;font-weight:bold;color:${b.main ? "#ffffff" : l.navy};text-decoration:none;">${esc(b.label)}</a></td></tr></table>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(m.title)}</title></head>
<body style="margin:0;padding:0;background:#eef3f7;">
${m.preview ? `<div style="display:none;max-height:0;overflow:hidden;">${esc(m.preview)}</div>` : ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#eef3f7"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#ffffff;">
<tr><td bgcolor="${l.navy}" style="padding:18px 28px;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding-right:14px;"><img src="${esc(l.url)}/site-icon/192.png" width="44" height="44" alt="" style="display:block;border:0;"></td><td style="${FONT}font-size:18px;line-height:24px;font-weight:bold;color:#ffffff;">${esc(l.name)}</td></tr></table></td></tr>
<tr><td style="padding:28px 28px 20px;">
<h1 style="${FONT}margin:0;font-size:24px;line-height:30px;color:${l.navy};">${esc(m.title)}</h1>
${m.intro ? `<p style="${FONT}margin:8px 0 0;font-size:16px;line-height:24px;color:#5a6b7b;">${esc(m.intro)}</p>` : ""}
${m.text ? `<p style="${FONT}margin:16px 0 0;font-size:16px;line-height:25px;color:#17222e;">${lines(m.text)}</p>` : ""}
${m.quote?.text.trim() ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:20px;"><tr><td bgcolor="#eef3f7" style="padding:16px 18px;"><p style="${FONT}margin:0 0 4px;font-size:14px;line-height:20px;color:#5a6b7b;">${esc(m.quote.label)}</p><p style="${FONT}margin:0;font-size:16px;line-height:25px;color:#17222e;word-break:break-word;">${lines(m.quote.text)}</p></td></tr></table>` : ""}
${rows.length ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:14px;">${rows.map(cell).join("")}</table>` : ""}
${m.buttons?.length ? `<div style="margin-top:22px;">${m.buttons.map(button).join("")}</div>` : ""}
</td></tr>
<tr><td style="padding:16px 28px 22px;border-top:1px solid #e3eaf0;${FONT}font-size:13px;line-height:20px;color:#5a6b7b;">${m.note ? `${esc(m.note)}<br>` : ""}${esc(l.name)}<br>${esc(l.address)}<br><a href="${esc(l.tel)}" style="color:#5a6b7b;">${esc(l.phone)}</a></td></tr>
</table></td></tr></table></body></html>`;
}

/* The same message for mail apps that only show plain text. */
export function mailText(l: Look, m: Mail) {
  return [m.title, m.intro, m.text && `\n${m.text.trim()}`, m.quote?.text.trim() && `\n${m.quote.label}:\n${m.quote.text.trim()}`, "", ...(m.rows ?? []).filter((r) => r.value?.trim()).map((r) => `${r.label}: ${r.value}`), "", ...(m.buttons ?? []).filter((b) => /^https?:/.test(b.href)).map((b) => `${b.label}: ${b.href}`), m.note, "", l.name, l.address, l.phone].filter((x) => x !== undefined).join("\n").replace(/\n{3,}/g, "\n\n");
}
