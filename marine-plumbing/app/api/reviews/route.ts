import { googleReviews } from "@/lib/google";
import { tooMany } from "@/lib/limit";
export const dynamic = "force-dynamic";
export async function GET() {
  if (await tooMany("reviews", 40, 10)) return Response.json({ reviews: [] }, { status: 429 });
  try { return Response.json(await googleReviews(), { headers: { "Cache-Control": "no-store" } }); }
  catch (e: any) { console.error("Google reviews:", e.message); return Response.json({ reviews: [] }, { status: 502 }); }
}
