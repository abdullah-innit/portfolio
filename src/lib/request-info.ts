import { z } from "zod";

/** Private items that visitors can request through the notification form. */
export const REQUEST_ITEMS = ["cv"] as const;

export type RequestItem = (typeof REQUEST_ITEMS)[number];

export const REQUEST_ITEM_LABELS: Record<RequestItem, string> = {
  cv: "CV",
};

export const requestInfoSchema = z.object({
  item: z.enum(REQUEST_ITEMS, { error: "Choose a valid item to request." }),
  email: z
    .string()
    .trim()
    .min(1, "Please enter your email address.")
    .max(200, "Email address is too long.")
    .email("Please enter a valid email address."),
});

export type RequestInfoValues = z.infer<typeof requestInfoSchema>;

export interface RequestInfoApiIssue {
  path: string;
  message: string;
}

export interface RequestInfoApiResponse {
  ok: boolean;
  configured: boolean;
  code?: "NOT_CONFIGURED" | "VALIDATION" | "RATE_LIMITED" | "PROVIDER_ERROR";
  error?: string;
  issues?: RequestInfoApiIssue[];
  id?: string;
}

/** Email subject for the owner notification. The destination address stays server-side. */
export function formatRequestSubject(item: RequestItem, email: string): string {
  return `${REQUEST_ITEM_LABELS[item]} request from ${email.trim()}`;
}

/** Plain-text notification body with the requester's email so Abdullah can reply with the CV. */
export function formatRequestText(item: RequestItem, email: string, requestedAt: Date): string {
  const label = REQUEST_ITEM_LABELS[item];
  return [
    `Someone requested my ${label} through the portfolio contact page.`,
    "",
    `Requested item: ${label}`,
    `Requester email: ${email.trim()}`,
    `Requested at: ${requestedAt.toISOString()} (UTC)`,
    "",
    `Reply to this email to send the ${label} to the requester.`,
    "",
    "Sent from Abdullah | Portfolio request notification.",
  ].join("\n");
}
