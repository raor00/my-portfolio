import { track } from "@vercel/analytics";

/**
 * The single entry point for events: Vercel Web Analytics always, GA4 and Meta
 * Pixel when their tags are on the page. No property may carry personal data.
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

type Properties = Record<string, string | number | boolean>;

type TagWindow = Window & {
  gtag?: (command: "event", name: string, properties?: Properties) => void;
  fbq?: (command: "track", name: string) => void;
};

export const ga4EventName = (event: AnalyticsEvent): string =>
  event === "contact_submit_success" ? "generate_lead" : event;

const PIXEL_EVENTS: Partial<Record<AnalyticsEvent, "Lead" | "Contact">> = {
  contact_submit_success: "Lead",
  whatsapp_click: "Contact",
  email_click: "Contact",
};

export const pixelEventName = (event: AnalyticsEvent) => PIXEL_EVENTS[event];

/** Vercel custom events accept two properties on this plan. */
export const limitProperties = (properties?: Properties): Properties | undefined =>
  properties && Object.fromEntries(Object.entries(properties).slice(0, 2));

export function trackEvent(event: AnalyticsEvent, properties?: Properties): void {
  if (typeof window === "undefined") return;
  const tags = window as TagWindow;
  const pixel = pixelEventName(event);
  // Each destination is isolated: analytics must never break navigation or form submission.
  for (const send of [
    () => track(event, limitProperties(properties)),
    () => tags.gtag?.("event", ga4EventName(event), properties),
    () => pixel && tags.fbq?.("track", pixel),
  ]) {
    try {
      send();
    } catch {}
  }
}
