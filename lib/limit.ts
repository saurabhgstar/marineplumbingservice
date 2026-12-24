import "server-only";
import { headers } from "next/headers";

const g = globalThis as unknown as { __hits?: Map<string, number[]> };
const hits: Map<string, number[]> = (g.__hits ??= new Map());

/* True when this visitor has done the same thing more than `max` times in `minutes`. */
export async function tooMany(action: string, max: number, minutes: number, extra = "") {
  const h = await headers();
  // The last address is the one our own proxy added; earlier ones can be made up by the visitor.
  const ip = h.get("x-forwarded-for")?.split(",").pop()?.trim() || h.get("x-real-ip") || "local";
  const key = `${action}:${ip}:${extra}`;
  const since = Date.now() - minutes * 60_000;
  const recent = (hits.get(key) ?? []).filter((t) => t > since);
  recent.push(Date.now());
  hits.set(key, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (v.every((t: number) => t < since)) hits.delete(k);
  return recent.length > max;
}
