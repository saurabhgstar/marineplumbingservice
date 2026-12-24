import { currentUser } from "@/lib/auth";
import { listMedia, storeFile } from "@/lib/media";

export async function GET() {
  if (!(await currentUser())) return Response.json({ message: "Sign in again." }, { status: 401 });
  return Response.json((await listMedia()).map((m) => ({ ...m })));
}
export async function POST(req: Request) {
  if (!(await currentUser())) return Response.json({ message: "Sign in again." }, { status: 401 });
  const origin = req.headers.get("origin"), host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (!origin || new URL(origin).host !== host) return Response.json({ message: "Blocked." }, { status: 403 });
  if (Number(req.headers.get("content-length")) > 26_000_000) return Response.json({ message: "Files can be up to 25 MB." }, { status: 413 });
  const file = (await req.formData()).get("file");
  if (!(file instanceof File)) return Response.json({ message: "No file received." }, { status: 400 });
  if (file.size > 25_000_000) return Response.json({ message: "Files can be up to 25 MB." }, { status: 413 });
  try { return Response.json(await storeFile(Buffer.from(await file.arrayBuffer()), file.name)); }
  catch (e: any) { return Response.json({ message: e.message }, { status: 400 }); }
}
