"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SITE_META } from "@/lib/site-meta";

export type HeaderVariant = "overlay" | "flow" | "workspace";

interface SiteHeaderProps {
  variant?: HeaderVariant;
  sceneIdx?: string;
  sceneTotal?: string;
  sceneLabel?: string;
  showScrollHint?: boolean;
}

export function SiteHeader({
  variant = "flow",
  sceneIdx,
  sceneTotal = "09",
  sceneLabel,
  showScrollHint = false,
}: SiteHeaderProps) {
  const [productsOpen, setProductsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!productsOpen) return;
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setProductsOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setProductsOpen(false);
    };
    window.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [productsOpen]);

  if (variant === "workspace") {
    return (
      <header className="zbs-hdr zbs-hdr-workspace" data-no-wipe>
        <div className="zbs-hdr-left">
          <Link href="/" className="zbs-logo-link">
            <span className="zbs-logo-dot" aria-hidden="true" />
            <span>{SITE_META.brandName}</span>
          </Link>
          <span className="zbs-hdr-sep" aria-hidden="true">/</span>
          <span className="zbs-ws-title">PULSE + ATLAS SANDBOX</span>
          <span className="zbs-ws-pill">Local Sandbox</span>
        </div>

        <nav className="zbs-hdr-nav" aria-label="Workspace navigation">
          <Link href={SITE_META.routes.preview}>Install</Link>
          <a
            href={SITE_META.routes.indexExternal}
            target="_blank"
            rel="noopener noreferrer"
          >
            Index ↗
          </a>
          <a
            href={SITE_META.founder.links.githubOrg}
            target="_blank"
            rel="noopener noreferrer"
            className="zbs-nav-hide-sm"
          >
            GitHub ↗
          </a>
          <Link href="/#founder">Company</Link>
        </nav>
      </header>
    );
  }

  return (
    <header
      className={
        variant === "overlay"
          ? "zbs-hdr zbs-hdr-overlay"
          : "zbs-hdr zbs-hdr-flow"
      }
      data-no-wipe
    >
      <div className="zbs-hdr-left">
        <Link href="/" className="zbs-logo-link">
          <span className="zbs-logo-dot" aria-hidden="true" />
          <span>{SITE_META.brandName}</span>
        </Link>

        {variant === "overlay" && sceneIdx && sceneLabel ? (
          <div className="zbs-scene-pill" aria-live="polite">
            <span className="zbs-scene-idx">
              {sceneIdx === "COMPANY" ? "COMPANY" : `${sceneIdx} / ${sceneTotal}`}
            </span>
            <span className="zbs-scene-name">{sceneLabel}</span>
          </div>
        ) : null}
      </div>

      <nav className="zbs-hdr-nav" aria-label="Primary navigation">
        <div className="zbs-dropdown" ref={menuRef}>
          <button
            type="button"
            className="zbs-nav-btn"
            aria-expanded={productsOpen}
            aria-haspopup="menu"
            onClick={() => setProductsOpen((v) => !v)}
          >
            Products ▾
          </button>
          {productsOpen && (
            <div className="zbs-dropdown-menu" role="menu">
              <Link
                href={SITE_META.routes.pulse}
                role="menuitem"
                onClick={() => setProductsOpen(false)}
              >
                <span>Pulse</span>
                <span className="zbs-menu-sub">state-aware memory</span>
              </Link>
              <Link
                href={SITE_META.routes.eye}
                role="menuitem"
                onClick={() => setProductsOpen(false)}
              >
                <span>ZBS Eye</span>
                <span className="zbs-menu-sub">macOS capture + MCP</span>
              </Link>
              <Link
                href={SITE_META.routes.cartographer}
                role="menuitem"
                onClick={() => setProductsOpen(false)}
              >
                <span>Cartographer</span>
                <span className="zbs-menu-sub">falsifiable work map</span>
              </Link>
              <a
                href={SITE_META.routes.researcherRepo}
                target="_blank"
                rel="noopener noreferrer"
                role="menuitem"
                onClick={() => setProductsOpen(false)}
              >
                <span>ZBS Researcher ↗</span>
                <span className="zbs-menu-sub">goal-driven deep research</span>
              </a>
              <a
                href={SITE_META.routes.indexExternal}
                target="_blank"
                rel="noopener noreferrer"
                role="menuitem"
                onClick={() => setProductsOpen(false)}
              >
                <span>ZBS Index ↗</span>
                <span className="zbs-menu-sub">dated AI tool catalog</span>
              </a>
            </div>
          )}
        </div>

        <Link href={SITE_META.routes.preview} className="zbs-nav-hide-sm">
          Install
        </Link>
        <Link href={SITE_META.routes.bench} className="zbs-nav-hide-sm">
          Bench
        </Link>
        <a
          href={SITE_META.founder.links.githubOrg}
          target="_blank"
          rel="noopener noreferrer"
          className="zbs-nav-hide-md"
        >
          GitHub ↗
        </a>
        <Link href="/#founder" className="zbs-nav-hide-sm">
          Company
        </Link>

        {variant === "overlay" && showScrollHint && (
          <span className="zbs-scroll-cue" aria-hidden="true">
            scroll ↓
          </span>
        )}

        <Link href={SITE_META.routes.app} className="zbs-hdr-cta">
          Launch /app
        </Link>
      </nav>
    </header>
  );
}
