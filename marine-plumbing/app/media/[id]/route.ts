import { db } from "@/lib/db";
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const [m] = await (await db()).all("SELECT mime, filename, data FROM media WHERE id=?", [(await params).id]);
  if (!m) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(m.data), { headers: { "Content-Type": m.mime, "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'" } });
}
