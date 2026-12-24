import { Importer } from "@/components/admin/Bits";
import { requireUser } from "@/lib/auth";
import { pending } from "@/lib/importer";
export default async function Import() { await requireUser("admin"); return <><div className="top"><div><h1>Import from the old website</h1><p>Do this once, while marineplumbingservice.com still shows the old site.</p></div></div><Importer count={(await pending()).length} /></>; }
