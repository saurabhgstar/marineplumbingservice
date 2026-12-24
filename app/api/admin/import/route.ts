import { currentUser } from "@/lib/auth";
import { importFile, importTexts, pending } from "@/lib/importer";
export async function POST(req: Request) {
  if ((await currentUser())?.role !== "admin") return Response.json({ message: "Only an admin can do this." }, { status: 403 });
  const origin = req.headers.get("origin"), host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (!origin || new URL(origin).host !== host) return Response.json({ message: "Blocked." }, { status: 403 });
  const { step, url } = await req.json();
  try {
    if (step === "list") return Response.json({ urls: await pending() });
    if (step === "file") return Response.json({ url: await importFile(String(url)) });
    if (step === "texts") return Response.json({ count: await importTexts() });
  } catch (e: any) { return Response.json({ message: e.name === "TimeoutError" ? "The old site took too long to answer." : e.message }, { status: 502 }); }
  return Response.json({ message: "Unknown step." }, { status: 400 });
}
