import type { Viewport } from "next";
import "@fontsource-variable/archivo/wdth.css";
import "./base.css";

// Content comes from the dashboard, so pages are built on request from memory.
export const dynamic = "force-dynamic";
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0f2a4a" };

export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="en-US" data-scroll-behavior="smooth" suppressHydrationWarning><body>{children}</body></html>;
}
