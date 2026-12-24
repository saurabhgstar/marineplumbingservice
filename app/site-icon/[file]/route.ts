import { siteIcon } from "@/lib/icon";
export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const n = parseInt((await params).file);
  return [32, 180, 192, 512].includes(n) ? siteIcon(n) : new Response("Not found", { status: 404 });
}
