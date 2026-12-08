"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { EngineConfig } from "@/lib/dot-engine/types";

const LazyDevPanel = dynamic(() => import("./dev-panel"), {
  ssr: false,
  loading: () => null,
});

interface DevPanelLoaderProps {
  config: EngineConfig;
  onChange: (next: EngineConfig) => void;
}

export function DevPanelLoader({ config, onChange }: DevPanelLoaderProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has("dev") && params.get("dev") !== "0") {
      setOpen(true);
    }

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditing =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if (e.key === "Escape") {
        setOpen(false);
        return;
      }

      if (!isEditing && e.shiftKey && e.key.toLowerCase() === "d") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  if (!open) return null;

  return (
    <LazyDevPanel
      config={config}
      onChange={onChange}
      onClose={() => setOpen(false)}
    />
  );
}
