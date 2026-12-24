import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { db } from "./db";
import { getSite } from "./store";
import { abs } from "./util";

async function read(url: string): Promise<Buffer | null> {
  if (url.startsWith("/media/")) { const [m] = await (await db()).all("SELECT data, mime FROM media WHERE id=?", [url.slice(7).replace(/\/$/, "")]); return m && String(m.mime).startsWith("image/") ? Buffer.from(m.data) : null; }
  if (!/^\/images\/[\w./-]+$/.test(url) || url.includes("..")) return null;
  try { return await fs.readFile(path.join(/*turbopackIgnore: true*/ process.cwd(), "public", url)); }
  catch { const r = await fetch(abs(url)).catch(() => null); return r?.ok ? Buffer.from(await r.arrayBuffer()) : null; }
}
/* The browser tab icon, made square in the size asked for. */
export async function siteIcon(size: number) {
  const s = await getSite();
  const src = (s.favicon && (await read(s.favicon))) || (await read("/images/favicon.png"));
  if (!src) return new Response("Not found", { status: 404 });
  const sharp = (await import("sharp")).default;
  const png = await sharp(src).resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=86400" } });
}
