import { Library } from "@/components/admin/MediaPicker";
import { requireUser } from "@/lib/auth";
export default async function Media() { await requireUser(); return <><div className="top"><div><h1>Files</h1><p>Photos are resized and compressed for you. You can also upload PDFs and MP3s, up to 25 MB each.</p></div></div><section className="card"><Library manage /></section></>; }
