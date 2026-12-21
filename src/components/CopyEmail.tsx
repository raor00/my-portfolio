"use client";

import { useState } from "react";
import { eventAttrs } from "@/lib/analytics";

export function CopyEmail({ email, label, copiedLabel }: { email: string; label: string; copiedLabel: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  }

  return (
    <>
      <button type="button" className="text-link cursor-pointer" onClick={copy} {...eventAttrs("email_click", "contact_copy")}>
        {copied ? copiedLabel : label}
      </button>
      <span className="sr-only" role="status">
        {copied ? copiedLabel : ""}
      </span>
    </>
  );
}
