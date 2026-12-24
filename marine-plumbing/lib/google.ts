import "server-only";
import { getSite } from "./store";

export type Card = { id: string; author: string; photo?: string; authorUrl?: string; rating: number; text: string; date: string; source: string; url?: string };
export const GOOGLE_PLACE_ID = "ChIJ58pRG38T9YgRO7B1hUVc05k"; // Marine Plumbing Service, Inc, Marietta
export const googleOn = () => !!process.env.GOOGLE_PLACES_API_KEY;

/* Live reviews from the business's Google listing, newest first. Google sends up to five and doesn't
   allow them to be saved, so they are asked for only when a visitor scrolls to the reviews. */
export async function googleReviews(): Promise<{ rating: number; count: number; url: string; reviews: Card[] }> {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  if (!key) throw new Error("GOOGLE_PLACES_API_KEY is not set");
  const id = (await getSite()).googlePlaceId || GOOGLE_PLACE_ID;
  const base = process.env.GOOGLE_PLACES_ORIGIN || "https://places.googleapis.com";
  const r = await fetch(`${base}/v1/places/${encodeURIComponent(id)}?languageCode=en`, {
    headers: { "X-Goog-Api-Key": key, "X-Goog-FieldMask": "rating,userRatingCount,googleMapsUri,reviews" }, cache: "no-store", signal: AbortSignal.timeout(6000),
  });
  if (!r.ok) throw new Error(`Google answered ${r.status}`);
  const p = await r.json();
  return {
    rating: p.rating ?? 0, count: p.userRatingCount ?? 0, url: p.googleMapsUri ?? "",
    reviews: (p.reviews ?? []).map((x: any): Card => ({
      id: x.name, author: x.authorAttribution?.displayName ?? "Google user", photo: x.authorAttribution?.photoUri, authorUrl: x.authorAttribution?.uri,
      rating: x.rating, text: x.text?.text ?? x.originalText?.text ?? "", date: x.publishTime ?? "", source: "Google Maps", url: x.googleMapsUri,
    })).filter((x: Card) => x.text).sort((a: Card, b: Card) => b.date.localeCompare(a.date)),
  };
}
