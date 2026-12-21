"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { trackEvent, type AnalyticsEvent } from "@/lib/analytics";
import { captureAttribution } from "@/lib/attribution";

function reportClick(event: MouseEvent) {
  const element = (event.target as Element).closest<HTMLElement>("[data-event]");
  if (!element) return;
  const { event: name, eventPlacement = "", eventSlug } = element.dataset;
  const properties: Record<string, string> =
    name === "language_switch"
      ? { from: document.documentElement.lang, to: element.getAttribute("hreflang") ?? "" }
      : { placement: eventPlacement, ...(eventSlug ? { slug: eventSlug } : {}) };
  // Only `eventAttrs` writes the attribute, so the value is a known event name.
  trackEvent(name as AnalyticsEvent, properties);
}

/** One delegated listener, so server rendered markup stays free of handlers. */
export function AnalyticsListener() {
  const pathname = usePathname();
  const viewedPath = useRef(pathname);

  useEffect(() => {
    captureAttribution();
    document.addEventListener("click", reportClick);
    return () => document.removeEventListener("click", reportClick);
  }, []);

  useEffect(() => {
    // The tag snippet reports the landing page view; later routes are reported here.
    if (viewedPath.current !== pathname) {
      viewedPath.current = pathname;
      (window as Window & { fbq?: (command: "track", name: "PageView") => void }).fbq?.("track", "PageView");
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.unobserve(entry.target);
          trackEvent("section_view", { section: (entry.target as HTMLElement).dataset.trackSection ?? "", page: pathname });
        }
      },
      // Seen once its top passes into the upper part of the screen, however tall it is.
      { rootMargin: "0px 0px -35% 0px" },
    );
    for (const section of document.querySelectorAll("[data-track-section]")) observer.observe(section);
    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
