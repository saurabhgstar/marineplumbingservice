import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/Bits";
import { currentUser } from "@/lib/auth";
import { db } from "@/lib/db";
export default async function Login() {
  if (await currentUser()) redirect("/admin/");
  const [{ n }] = await (await db()).all("SELECT COUNT(*) AS n FROM users");
  return <div className="login-page"><div>{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/images/logo-white.png" alt="Marine Plumbing Service" /><LoginForm />{Number(n) === 0 && <p className="setup">No account exists yet. Set ADMIN_EMAIL and ADMIN_PASSWORD on the server, then restart it.</p>}</div></div>;
}
