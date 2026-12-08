"use client";

import { useState } from "react";
import posthog from "posthog-js";

type CopyButtonProps = {
  text: string;
  label: string;
  doneLabel?: string;
  posthogEvent?: string;
  posthogProps?: Record<string, unknown>;
};

export function CopyButton({ text, label, doneLabel = "copied", posthogEvent, posthogProps }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    if (posthogEvent) {
      posthog.capture(posthogEvent, posthogProps);
    }
    window.setTimeout(() => setCopied(false), 2200);
  }

  return (
    <button
      type="button"
      className={copied ? "btn-ascii is-done" : "btn-ascii"}
      onClick={copy}
    >
      {copied ? doneLabel : label}
    </button>
  );
}
