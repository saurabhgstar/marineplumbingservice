"use server";
import { after } from "next/server";
import { getForm, save } from "@/lib/store";
import { mailLead } from "@/lib/mail";
import { tooMany } from "@/lib/limit";
import type { Lead } from "@/lib/types";

export type LeadState = { ok?: boolean; message?: string; errors?: Record<string, string>; values?: Record<string, string> };

export async function sendLead(_: LeadState, form: FormData): Promise<LeadState> {
  const v = (k: string, max = 200) => String(form.get(k) ?? "").trim().slice(0, max);
  const values = { firstName: v("firstName", 80), lastName: v("lastName", 80), email: v("email", 160), phone: v("phone", 40), street: v("street"), city: v("city", 80), zip: v("zip", 12), issue: v("issue", 4000), topic: v("topic", 60) };
  // A hidden field that people never see. Only bots fill it in.
  if (v("company")) return { ok: true };
  const set = await getForm();
  if (!set.topics.some((t) => t.label === values.topic)) values.topic = "";
  const errors: Record<string, string> = {};
  if (set.requireEmail && !values.email) errors.email = "Enter your email address";
  if (!values.firstName) errors.firstName = "Enter your first name";
  if (values.phone.replace(/\D/g, "").length < 10) errors.phone = "Enter a 10-digit phone number";
  if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = "Check the email address";
  if (!values.issue && !values.topic) errors.issue = "Tell us what’s wrong";
  if (Object.keys(errors).length) return { errors, values, message: "Some details are missing. Check the fields marked below." };
  // Sent within two seconds of the page opening. Could be autofill, so ask again instead of dropping it.
  if (Date.now() - Number(v("at")) < 2000) return { values, message: "Please check your details, then press Send request again." };
  if (await tooMany("lead", 5, 60)) return { values, message: "You’ve sent several requests already. Please call us instead." };
  const consent = form.get("consent") === "on";
  const lead: Lead = { ...values, consent, consentAt: consent ? new Date().toISOString() : undefined, page: v("page"), status: "new" };
  try {
    const id = await save("leads", null, lead);
    after(() => mailLead(lead, id).catch((e) => console.error("Could not email the request:", e.message)));
    return { ok: true };
  } catch (e) {
    console.error(e);
    return { values, message: "Your request didn’t go through. Please try again, or call us." };
  }
}
