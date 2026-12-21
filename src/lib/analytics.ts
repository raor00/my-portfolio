import { track } from "@vercel/analytics";

/**
 * Cookieless custom events for Vercel Web Analytics.
 *
 * `track` is client-only, so every call is guarded: server components and the
 * static export path simply do nothing. Event names stay stable and low
 * cardinality so the dashboard stays readable.
 */
export type AnalyticsEvent =
  | "contact_submit_success"
  | "contact_submit_error"
  | "cta_hire_click"
  | "cta_contact_click"
  | "project_card_open"
  | "project_demo_open"
  | "language_switch"
  | "cv_download"
  | "whatsapp_click"
  | "email_click"
  | "linkedin_click"
  | "github_click"
  | "project_live_click"
  | "section_view"
  | "contact_form_start";

export interface EventAttrs {
  "data-event": AnalyticsEvent;
  "data-event-placement": string;
  "data-event-slug"?: string;
}

/** Server components declare events as data; a delegated client listener reports them. */
export const eventAttrs = (event: AnalyticsEvent, placement: string, slug?: string): EventAttrs => ({
  "data-event": event,
  "data-event-placement": placement,
  ...(slug ? { "data-event-slug": slug } : {}),
});

export function trackEvent(event: AnalyticsEvent, properties?: Record<string, string | number | boolean>): void {
  if (typeof window === "undefined") return;
  try {
    track(event, properties);
  } catch {
    // Analytics must never break navigation or form submission.
  }
}
