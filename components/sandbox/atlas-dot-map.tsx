"use client";

import { useEffect, useMemo, useRef } from "react";
import type { RankedMemory, SandboxMemory } from "@/lib/sandbox/types";

interface AtlasDotMapProps {
  allMemories: SandboxMemory[];
  ranked: RankedMemory[];
  highlightedId: string | null;
  onSelectMemory: (id: string) => void;
}

const TAU = Math.PI * 2;

export function AtlasDotMap({
  allMemories,
  ranked,
  highlightedId,
  onSelectMemory,
}: AtlasDotMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const layout = useMemo(() => {
    const topIds = new Set(ranked.slice(0, 3).map((r) => r.memory.id));
    const scoreById = new Map(ranked.map((r) => [r.memory.id, r.score]));
    const maxDays = Math.max(30, ...allMemories.map((m) => m.daysAgo));

    return allMemories.map((m, idx) => {
      // X = recency (right = today, left = older) with slight deterministic jitter
      const recency = 1 - Math.log1p(m.daysAgo) / Math.log1p(maxDays);
      const jitterY = ((Math.sin(idx * 91.7 + m.id.length * 17) + 1) * 0.5) * 0.64 + 0.18;
      return {
        id: m.id,
        title: m.title,
        anchor: m.anchor,
        isTop: topIds.has(m.id),
        score: scoreById.get(m.id) ?? 0.1,
        nx: 0.08 + recency * 0.84,
        ny: m.anchor ? Math.min(0.45, jitterY * 0.6) : Math.max(0.32, jitterY),
      };
    });
  }, [allMemories, ranked]);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const draw = () => {
      const w = Math.max(280, cv.clientWidth);
      const h = Math.max(140, cv.clientHeight);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
        cv.width = Math.round(w * dpr);
        cv.height = Math.round(h * dpr);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#050505";
      ctx.fillRect(0, 0, w, h);

      // Subtle background dot grid
      ctx.fillStyle = "#f5f5f5";
      ctx.globalAlpha = 0.08;
      for (let gx = 20; gx < w - 12; gx += 22) {
        for (let gy = 18; gy < h - 14; gy += 22) {
          ctx.fillRect(gx, gy, 1.2, 1.2);
        }
      }

      // Connect top-3 retrieved nodes in rank order with thin dotted path
      const topPts = layout
        .filter((n) => n.isTop)
        .sort((a, b) => b.score - a.score)
        .map((n) => ({ ...n, x: n.nx * w, y: n.ny * h }));

      if (topPts.length >= 2) {
        ctx.fillStyle = "#8beef7";
        for (let i = 0; i < topPts.length - 1; i++) {
          const a = topPts[i];
          const b = topPts[i + 1];
          const dist = Math.hypot(b.x - a.x, b.y - a.y);
          const steps = Math.max(6, Math.round(dist / 10));
          ctx.globalAlpha = 0.38;
          for (let s = 1; s < steps; s++) {
            const q = s / steps;
            ctx.beginPath();
            ctx.arc(a.x + (b.x - a.x) * q, a.y + (b.y - a.y) * q, 1, 0, TAU);
            ctx.fill();
          }
        }
      }

      // Render memory dots (anchors as diamonds, regular as circles)
      for (const node of layout) {
        const x = node.nx * w;
        const y = node.ny * h;
        const isHi = node.id === highlightedId;
        const active = node.isTop || isHi;
        ctx.fillStyle = active ? "#8beef7" : "#f5f5f5";
        ctx.globalAlpha = isHi ? 1 : node.isTop ? 0.92 : node.anchor ? 0.68 : 0.3;

        const r = isHi ? 5.5 : node.isTop ? 4.5 : node.anchor ? 3.8 : 2.8;
        ctx.beginPath();
        if (node.anchor) {
          ctx.moveTo(x, y - r - 1);
          ctx.lineTo(x + r + 1, y);
          ctx.lineTo(x, y + r + 1);
          ctx.lineTo(x - r - 1, y);
          ctx.closePath();
        } else {
          ctx.arc(x, y, r, 0, TAU);
        }
        ctx.fill();

        if (active) {
          ctx.globalAlpha = 0.78;
          ctx.font = "10px 'Fragment Mono', ui-monospace, monospace";
          ctx.fillStyle = "#f5f5f5";
          const label = node.title.slice(0, 24) + (node.title.length > 24 ? "…" : "");
          const alignRight = x > w * 0.64;
          ctx.textAlign = alignRight ? "right" : "left";
          ctx.textBaseline = "middle";
          ctx.fillText(label, alignRight ? x - 10 : x + 10, y);
        }
      }

      ctx.globalAlpha = 1;
      ctx.font = "10px 'Fragment Mono', ui-monospace, monospace";
      ctx.fillStyle = "#828280";
      ctx.textAlign = "left";
      ctx.fillText("older", 12, h - 10);
      ctx.textAlign = "right";
      ctx.fillText("recent", w - 12, h - 10);
    };

    draw();
    window.addEventListener("resize", draw);
    return () => window.removeEventListener("resize", draw);
  }, [layout, highlightedId]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const cv = canvasRef.current;
    if (!cv || layout.length === 0) return;
    const rect = cv.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    let bestId: string | null = null;
    let bestDist = 26;
    for (const node of layout) {
      const dist = Math.hypot(node.nx * rect.width - x, node.ny * rect.height - y);
      if (dist < bestDist) {
        bestDist = dist;
        bestId = node.id;
      }
    }
    if (bestId) onSelectMemory(bestId);
  };

  return (
    <div className="atlas-card">
      <div className="atlas-head">
        <span>ATLAS MEMORY TERRAIN · ◆ ANCHOR · ● EPISODE</span>
        <div className="atlas-counts">
          <span>memories: {allMemories.length}</span>
          <span>anchors: {allMemories.filter((m) => m.anchor).length}</span>
          <span>matched: {ranked.length}</span>
        </div>
      </div>
      <canvas
        ref={canvasRef}
        className="atlas-canvas"
        onClick={handleClick}
        aria-label="Atlas memory dot map"
      />
    </div>
  );
}
