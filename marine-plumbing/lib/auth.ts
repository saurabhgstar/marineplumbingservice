import "server-only";
import { createHash, randomBytes, randomUUID, scrypt as _scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db, type Db } from "./db";

const scrypt = promisify(_scrypt) as (p: string, s: Buffer, n: number) => Promise<Buffer>;
const COOKIE = "mps_session";
const DAYS = 14;
const sha = (s: string) => createHash("sha256").update(s).digest("hex");

export type User = { id: string; email: string; name: string; role: "admin" | "editor" };

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${(await scrypt(password, salt, 64)).toString("hex")}`;
}
export async function checkPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  return timingSafeEqual(await scrypt(password, Buffer.from(salt, "hex"), 64), Buffer.from(hash, "hex"));
}

/* Creates the first account from ADMIN_EMAIL and ADMIN_PASSWORD. */
export async function ensureAdmin(d: Db) {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) return;
  const [{ n }] = await d.all("SELECT COUNT(*) AS n FROM users");
  const [existing] = await d.all("SELECT id FROM users WHERE email=?", [email]);
  if (process.env.ADMIN_RESET === "1" && existing) {
    await d.run("UPDATE users SET hash=?, role='admin' WHERE id=?", [await hashPassword(password), existing.id]);
    await d.run("DELETE FROM sessions WHERE user_id=?", [existing.id]);
  } else if (Number(n) === 0) {
    await createUser({ email, name: "Admin", role: "admin", password }, d);
  }
}

export async function createUser(u: { email: string; name: string; role: string; password: string }, d?: Db) {
  d ??= await db();
  await d.run("INSERT INTO users (id,email,name,role,hash,created_at) VALUES (?,?,?,?,?,?)", [
    randomUUID(), u.email.trim().toLowerCase(), u.name.trim(), u.role === "admin" ? "admin" : "editor", await hashPassword(u.password), new Date().toISOString(),
  ]);
}

const DUMMY = `${"00".repeat(16)}:${"00".repeat(64)}`;
export async function signIn(email: string, password: string) {
  const d = await db();
  const [u] = await d.all("SELECT * FROM users WHERE email=?", [email.trim().toLowerCase()]);
  // Same work whether or not the account exists, so timing gives nothing away.
  const ok = await checkPassword(password, u?.hash ?? DUMMY);
  if (!u || !ok) return false;
  const token = randomBytes(32).toString("hex");
  const expires = Date.now() + DAYS * 864e5;
  await d.run("DELETE FROM sessions WHERE expires<?", [Date.now()]);
  await d.run("INSERT INTO sessions (token,user_id,expires) VALUES (?,?,?)", [sha(token), u.id, expires]);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, sameSite: "lax", path: "/", expires: new Date(expires),
    secure: (process.env.SITE_URL ?? "").startsWith("https") && process.env.NODE_ENV === "production",
  });
  return true;
}

export async function signOut() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await (await db()).run("DELETE FROM sessions WHERE token=?", [sha(token)]);
  jar.delete(COOKIE);
}

export async function currentUser(): Promise<User | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [u] = await (await db()).all(
    "SELECT u.id,u.email,u.name,u.role FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=? AND s.expires>?", [sha(token), Date.now()]);
  return u ? ({ ...u } as User) : null;
}

export async function requireUser(role?: "admin") {
  const u = await currentUser();
  if (!u) redirect("/admin/login/");
  if (role === "admin" && u.role !== "admin") redirect("/admin/");
  return u;
}
