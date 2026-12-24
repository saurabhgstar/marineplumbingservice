import type { Metadata } from "next";
import "./admin.css";
export const metadata: Metadata = { title: "Dashboard", robots: { index: false, follow: false } };
export default function L({ children }: { children: React.ReactNode }) { return children; }
