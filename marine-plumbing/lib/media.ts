import "server-only";
import { randomUUID } from "node:crypto";
import { db } from "./db";

const OTHER: Record<string, [string, (b: Buffer) => boolean]> = {
  pdf: ["application/pdf", (b) => b.subarray(0, 5).toString() === "%PDF-"],
  mp3: ["audio/mpeg", (b) => b.subarray(0, 3).toString() === "ID3" || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0)],
};

/* Photos are turned upright, shrunk to 2000px and saved as WebP. Files live in the database,
   so a new deploy never wipes them and one database backup covers the whole site. */
export async function storeFile(buf: Buffer, filename: string, alt = "", source?: string) {
  const ext = filename.split(".").pop()?.toLowerCase() ?? "";
  let out = buf, mime: string, width: number | null = null, height: number | null = null, kind: string;
  if (OTHER[ext]) {
    if (!OTHER[ext][1](buf)) throw new Error("This file doesn’t match its type.");
    mime = OTHER[ext][0]; kind = ext;
  } else {
    const sharp = (await import("sharp")).default;
    try {
      const img = sharp(buf, { limitInputPixels: 80_000_000 }).rotate().resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true });
      const r = await img.webp({ quality: 82 }).toBuffer({ resolveWithObject: true });
      out = r.data; width = r.info.width; height = r.info.height;
    } catch { throw new Error("Use a JPG, PNG, WebP, GIF, PDF or MP3 file."); }
    mime = "image/webp"; kind = "webp";
  }
  const id = `${randomUUID()}.${kind}`;
  await (await db()).run("INSERT INTO media (id,filename,alt,mime,width,height,size,source,data,created_at) VALUES (?,?,?,?,?,?,?,?,?,?)",
    [id, filename.slice(0, 190), alt.slice(0, 300), mime, width, height, out.length, source ?? null, out, new Date().toISOString()]);
  return { id, url: `/media/${id}`, width, height };
}
export const listMedia = async () => (await db()).all("SELECT id, filename, alt, mime, width, height, size, created_at FROM media ORDER BY created_at DESC");
