"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/** A native disclosure, so it opens without JavaScript; this adds closing on Escape and navigation. */
export function MobileMenu({ label, children }: { label: string; children: React.ReactNode }) {
  const details = useRef<HTMLDetailsElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (details.current) details.current.open = false;
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const menu = details.current;
      if (event.key !== "Escape" || !menu?.open) return;
      menu.open = false;
      menu.querySelector("summary")?.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <details
      ref={details}
      onClick={(event) => {
        // A link to the current page does not change the pathname, so close on any link click.
        if ((event.target as HTMLElement).closest("a") && details.current) details.current.open = false;
      }}
    >
      <summary className="menu-button">{label}</summary>
      <div className="menu-panel">{children}</div>
    </details>
  );
}
