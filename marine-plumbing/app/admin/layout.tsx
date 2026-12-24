import type { Metadata, Viewport } from "next";
import "@fontsource-variable/archivo/wdth.css";
import "../base.css";
import "./admin.css";
import { getSite } from "@/lib/store";
export const dynamic = "force-dynamic";
export const viewport: Viewport = { width: "device-width", initialScale: 1 };
export const generateMetadata = async (): Promise<Metadata> => ({ title: "Dashboard", robots: { index: false, follow: false }, icons: { icon: `/site-icon/32.png?v=${(await getSite()).updatedAt.replace(/\D/g, "")}` } });
/* A separate shell from the website, so custom code and brand colours never reach the dashboard. */
export default function L({ children }: { children: React.ReactNode }) { return <html lang="en-US"><body>{children}</body></html>; }
