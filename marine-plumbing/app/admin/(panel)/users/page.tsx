import { AddUser, Password, RemoveUser } from "@/components/admin/Bits";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
export default async function Users() {
  const me = await requireUser();
  const users = me.role === "admin" ? await (await db()).all("SELECT id,name,email,role FROM users ORDER BY created_at") : [];
  return <><div className="top"><h1>{me.role === "admin" ? "People and password" : "Your password"}</h1></div>
    {me.role === "admin" && <><section className="card"><h2>Who can sign in</h2><div className="scroll"><table><tbody>{users.map((u) => <tr key={u.id}><td>{u.name}<small>{u.email}</small></td><td>{u.role === "admin" ? "Admin" : "Editor"}</td><td>{u.id === me.id ? "You" : <RemoveUser id={u.id} name={u.name} />}</td></tr>)}</tbody></table></div></section><AddUser /></>}<Password /></>;
}
