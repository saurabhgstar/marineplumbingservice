import type { LeadStatus } from "./types";
export const STATUS_LABEL: Record<LeadStatus, string> = { new: "New", contacted: "Contacted", scheduled: "Scheduled", done: "Done", spam: "Spam" };
