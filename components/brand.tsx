"use client";

import Link from "next/link";
import { SITE_META } from "@/lib/site-meta";

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="brand-clean" aria-label="ZBS GG home">
      <span className="brand-mark-dot" aria-hidden="true" />
      <span className="brand-clean-name">{SITE_META.brandName}</span>
      {!compact && (
        <span className="brand-clean-sub">continuity software</span>
      )}
    </Link>
  );
}
