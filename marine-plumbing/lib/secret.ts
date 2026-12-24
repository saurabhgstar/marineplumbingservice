import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
/* Keeps the email password unreadable in the database and its backups. The key comes from the server's settings, not the database. */
const key = () => createHash("sha256").update(`mail:${process.env.APP_SECRET || process.env.DATABASE_URL || "local"}`).digest();
export function lock(text: string) {
  const iv = randomBytes(12), c = createCipheriv("aes-256-gcm", key(), iv);
  const out = Buffer.concat([c.update(text, "utf8"), c.final()]);
  return `v1.${Buffer.concat([iv, c.getAuthTag(), out]).toString("base64")}`;
}
export function unlock(text?: string) {
  if (!text?.startsWith("v1.")) return "";
  try { const b = Buffer.from(text.slice(3), "base64"), d = createDecipheriv("aes-256-gcm", key(), b.subarray(0, 12)); d.setAuthTag(b.subarray(12, 28)); return d.update(b.subarray(28), undefined, "utf8") + d.final("utf8"); }
  catch { return ""; }
}
