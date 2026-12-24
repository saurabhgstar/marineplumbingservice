import { ImageResponse } from "next/og";
import { getSite } from "@/lib/store";
/* Share image for pages without their own photo. */
export async function GET(req: Request) {
  const t = (new URL(req.url).searchParams.get("t") ?? "Marine Plumbing Service").slice(0, 90);
  const s = await getSite();
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", background: "#0f2a4a", color: "#fff", padding: 72 }}>
      <div style={{ display: "flex", flexDirection: "column", width: 26, marginRight: 56 }}><div style={{ flex: 1, background: "#1f6fc4", borderRadius: "13px 13px 0 0" }} /><div style={{ height: 40, background: "#c9a14a" }} /><div style={{ flex: 1, background: "#d42a22", borderRadius: "0 0 13px 13px" }} /></div>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
        <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.08, letterSpacing: -2 }}>{t}</div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 34 }}><div style={{ fontWeight: 700 }}>{s.name}</div><div style={{ color: "#b9d0e6" }}>{`${s.city}, ${s.region}   ${s.phone}`}</div></div>
      </div>
    </div>, { width: 1200, height: 630, headers: { "Cache-Control": "public, max-age=86400" } });
}
