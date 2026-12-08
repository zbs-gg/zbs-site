import type { EngineConfig, SafeStageRect, SampledForm } from "./types";
import { researcherShapeCoords } from "./geometry";

const TAU = Math.PI * 2;
const PI = Math.PI;

export const RESEARCHER_SOURCE_IDS = [
  "youtube",
  "reddit",
  "x",
  "telegram",
  "instagram",
  "tiktok",
  "meta",
  "github",
  "stackoverflow",
  "google",
  "threads",
  "internet",
] as const;

export type ResearcherSourceId = (typeof RESEARCHER_SOURCE_IDS)[number];

const SOURCE_LABELS: Record<ResearcherSourceId, [string, string, string]> = {
  youtube: ["videos", "comments", "shorts"],
  reddit: ["posts", "comments", "threads"],
  x: ["posts", "replies", "threads"],
  telegram: ["channels", "messages", "media"],
  instagram: ["posts", "comments", "reels"],
  tiktok: ["videos", "comments", "sounds"],
  meta: ["posts", "comments", "groups"],
  github: ["repos", "issues", "commits"],
  stackoverflow: ["questions", "answers", "tags"],
  google: ["results", "snippets", "pages"],
  threads: ["posts", "replies", "reposts"],
  internet: ["pages", "articles", "docs"],
};

function thinGrid(g: Uint8Array, N: number): Uint8Array {
  const at = (x: number, y: number) =>
    x < 0 || y < 0 || x >= N || y >= N ? 0 : g[y * N + x];
  for (let it = 0; it < 24; it++) {
    let changed = false;
    for (let s = 0; s < 2; s++) {
      const del: number[] = [];
      for (let y = 0; y < N; y++) {
        for (let x = 0; x < N; x++) {
          if (!g[y * N + x]) continue;
          const p2 = at(x, y - 1);
          const p3 = at(x + 1, y - 1);
          const p4 = at(x + 1, y);
          const p5 = at(x + 1, y + 1);
          const p6 = at(x, y + 1);
          const p7 = at(x - 1, y + 1);
          const p8 = at(x - 1, y);
          const p9 = at(x - 1, y - 1);
          const B = p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9;
          if (B < 2 || B > 6) continue;
          const q = [p2, p3, p4, p5, p6, p7, p8, p9, p2];
          let A = 0;
          for (let k = 0; k < 8; k++) if (q[k] === 0 && q[k + 1] === 1) A++;
          if (A !== 1) continue;
          if (s === 0) {
            if (p2 * p4 * p6 || p4 * p6 * p8) continue;
          } else {
            if (p2 * p4 * p8 || p2 * p6 * p8) continue;
          }
          del.push(y * N + x);
        }
      }
      if (del.length) {
        changed = true;
        for (const k of del) g[k] = 0;
      }
    }
    if (!changed) break;
  }
  return g;
}

function parametricFallback(id: ResearcherSourceId, step: number): Array<[number, number]> {
  const P: Array<[number, number]> = [];
  const seg = (x0: number, y0: number, x1: number, y1: number) => {
    const L = Math.hypot(x1 - x0, y1 - y0);
    const n = Math.max(1, Math.round(L / step));
    for (let i = 0; i <= n; i++) {
      const q = i / n;
      P.push([x0 + (x1 - x0) * q, y0 + (y1 - y0) * q]);
    }
  };
  const arc2 = (cx: number, cy: number, r: number, a0: number, a1: number) => {
    const n = Math.max(4, Math.round((Math.abs(a1 - a0) * r) / step));
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n;
      P.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
  };
  const circ2 = (cx: number, cy: number, r: number) => arc2(cx, cy, r, 0, TAU);
  const dot2 = (x: number, y: number) => P.push([x, y]);
  const rr = (x: number, y: number, w: number, h: number, rad: number) => {
    seg(x - w / 2 + rad, y - h / 2, x + w / 2 - rad, y - h / 2);
    arc2(x + w / 2 - rad, y - h / 2 + rad, rad, -PI / 2, 0);
    seg(x + w / 2, y - h / 2 + rad, x + w / 2, y + h / 2 - rad);
    arc2(x + w / 2 - rad, y + h / 2 - rad, rad, 0, PI / 2);
    seg(x + w / 2 - rad, y + h / 2, x - w / 2 + rad, y + h / 2);
    arc2(x - w / 2 + rad, y + h / 2 - rad, rad, PI / 2, PI);
    seg(x - w / 2, y + h / 2 - rad, x - w / 2, y - h / 2 + rad);
    arc2(x - w / 2 + rad, y - h / 2 + rad, rad, PI, PI * 1.5);
  };

  switch (id) {
    case "youtube":
      rr(0, 0, 88, 60, 16);
      seg(-12, -14, -12, 14);
      seg(-12, -14, 18, 0);
      seg(-12, 14, 18, 0);
      break;
    case "reddit":
      arc2(0, 8, 28, PI + 0.3, PI * 2 - 0.3);
      arc2(0, 8, 28, 0.3, PI - 0.3);
      dot2(-11, 4);
      dot2(11, 4);
      arc2(0, 10, 14, 0.35, PI - 0.35);
      circ2(3, -24, 5);
      seg(3, -19, 11, 4);
      break;
    case "x":
      seg(-26, -26, 26, 26);
      seg(-26, 26, 26, -26);
      seg(-32, -26, -20, -26);
      seg(20, 26, 32, 26);
      break;
    case "telegram":
      seg(-32, -6, 30, -22);
      seg(30, -22, 14, 26);
      seg(14, 26, 2, 6);
      seg(2, 6, -32, -6);
      seg(2, 6, 30, -22);
      break;
    case "instagram":
      rr(0, 0, 60, 60, 18);
      circ2(0, 0, 16);
      dot2(18, -18);
      break;
    case "tiktok":
      seg(-2, 26, -2, -18);
      arc2(-2, 6, 18, -PI / 2, 0.25);
      circ2(-16, 22, 9);
      seg(-2, -18, 20, -25);
      break;
    case "meta":
      circ2(-15, 0, 16);
      circ2(15, 0, 16);
      break;
    case "github":
      arc2(0, 2, 26, PI * 0.1, PI * 0.9);
      dot2(-10, -2);
      dot2(10, -2);
      seg(-14, 16, -14, 26);
      seg(0, 18, 0, 28);
      seg(14, 16, 14, 26);
      break;
    case "stackoverflow":
      seg(-22, 10, -22, 28);
      seg(-22, 28, 22, 28);
      seg(22, 28, 22, 10);
      seg(-12, 18, 12, 18);
      seg(-10, 8, 12, 12);
      seg(-6, -2, 14, 5);
      seg(1, -13, 18, -2);
      break;
    case "google":
      arc2(0, 0, 26, -PI * 0.32, PI * 1.55);
      seg(2, 0, 27, 0);
      break;
    case "threads":
      arc2(0, 0, 28, -0.35, PI * 1.75);
      circ2(0, 2, 12);
      break;
    case "internet":
      circ2(0, 0, 28);
      seg(-28, 0, 28, 0);
      seg(0, -28, 0, 28);
      arc2(-14, 0, 14, -PI / 2, PI / 2);
      arc2(14, 0, 14, PI / 2, PI * 1.5);
      break;
  }
  return P;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export class ResearcherLogos {
  private images: Partial<Record<ResearcherSourceId, HTMLImageElement | null>> = {};
  private pathCache = new Map<string, Array<[number, number]>>();
  private takenCache = new Map<
    string,
    { P: Array<[number, number]>; cnt: number; taken: Uint8Array; k: number }
  >();
  private offscreen: HTMLCanvasElement | null = null;
  private offscreenCtx: CanvasRenderingContext2D | null = null;

  public centers: Array<{ x: number; y: number }> = Array.from({ length: 12 }, () => ({
    x: 0,
    y: 0,
  }));
  public hvArr = new Array<number>(12).fill(0);
  public nvArr = new Array<number>(12).fill(0);
  public radius = 24;
  public cx0 = 0;
  public cy0 = 0;
  private step = 5.4;

  private ensureImg(id: ResearcherSourceId): HTMLImageElement | null {
    if (id in this.images) return this.images[id] ?? null;
    if (typeof window === "undefined") return null;
    this.images[id] = null;
    const im = new Image();
    im.onload = () => {
      this.images[id] = im;
      this.pathCache.clear();
      this.takenCache.clear();
    };
    im.onerror = () => {
      this.images[id] = null;
    };
    im.src = `/logos/${id}.svg`;
    return null;
  }

  private sampleLogoPoints(id: ResearcherSourceId, step: number): Array<[number, number]> {
    const key = `${id}_${step.toFixed(2)}`;
    const cached = this.pathCache.get(key);
    if (cached) return cached;

    const im = this.ensureImg(id);
    if (im && im.naturalWidth > 0 && typeof document !== "undefined") {
      try {
        const N = Math.max(16, Math.min(44, Math.round((92 / step) * 1.4)));
        const R = N * 5;
        if (!this.offscreen) this.offscreen = document.createElement("canvas");
        if (this.offscreen.width !== R || this.offscreen.height !== R) {
          this.offscreen.width = R;
          this.offscreen.height = R;
        }
        if (!this.offscreenCtx) {
          this.offscreenCtx = this.offscreen.getContext("2d", {
            willReadFrequently: true,
          });
        }
        const g = this.offscreenCtx;
        if (g) {
          g.clearRect(0, 0, R, R);
          const iw = im.naturalWidth || 32;
          const ih = im.naturalHeight || 32;
          const s = Math.min(R / iw, R / ih) * 0.92;
          g.drawImage(im, (R - iw * s) / 2, (R - ih * s) / 2, iw * s, ih * s);
          const dat = g.getImageData(0, 0, R, R).data;
          const grid = new Uint8Array(N * N);
          const b = 5;
          for (let cy = 0; cy < N; cy++) {
            for (let cx = 0; cx < N; cx++) {
              let hit = 0;
              for (let y = cy * b; y < (cy + 1) * b && !hit; y++) {
                for (let x = cx * b; x < (cx + 1) * b; x++) {
                  if (dat[(y * R + x) * 4 + 3] > 55) {
                    hit = 1;
                    break;
                  }
                }
              }
              if (hit) grid[cy * N + cx] = 1;
            }
          }
          thinGrid(grid, N);
          const out: Array<[number, number]> = [];
          const cell = 92 / N;
          for (let cy = 0; cy < N; cy++) {
            for (let cx = 0; cx < N; cx++) {
              if (grid[cy * N + cx]) {
                out.push([(cx + 0.5) * cell - 46, (cy + 0.5) * cell - 46]);
              }
            }
          }
          if (out.length > 8) {
            this.pathCache.set(key, out);
            return out;
          }
        }
      } catch {
        // fallback to parametric
      }
    }

    const fb = parametricFallback(id, step);
    this.pathCache.set(key, fb);
    return fb;
  }

  public prep(
    stage: SafeStageRect,
    cfg: EngineConfig,
    resAct: boolean,
    resZ: number,
    mouseX: number | null,
    mouseY: number | null,
  ): void {
    const sc = stage.size / 1000;
    const coords = researcherShapeCoords(cfg);
    this.cx0 = stage.ox + 500 * sc;
    this.cy0 = stage.oy + 500 * sc;

    const maxRad = stage.isNarrow ? 13 : 24;
    this.radius = Math.min(maxRad, Math.floor(stage.size * 0.048 * cfg.lsz));
    this.step = 6.5 / Math.max(0.5, cfg.ldn);

    const maxSpread = stage.isNarrow ? 1.1 : Math.min(1.28, cfg.lsp);
    let spread = 1 + (maxSpread - 1) * resZ;

    if (resZ > 0.01) {
      const pad = this.radius + 14;
      const minX = stage.left + pad;
      const maxX = stage.right - pad;
      const minY = stage.top + pad;
      const maxY = stage.bottom - pad;
      const lim = (v: number, c0: number, lo: number, hi: number) => {
        const d = v - c0;
        if (Math.abs(d) < 0.001) return Infinity;
        return d > 0 ? (hi - c0) / d : (lo - c0) / d;
      };
      let f = spread;
      for (let i = 0; i < 12; i++) {
        const bx = stage.ox + coords[i][0] * sc;
        const by = stage.oy + coords[i][1] * sc;
        f = Math.min(
          f,
          lim(bx, this.cx0, minX, maxX),
          lim(by, this.cy0, minY, maxY),
        );
      }
      spread = Math.max(1, Math.min(spread, f));
    }

    const hoverR = stage.isNarrow ? 34 : 58;
    for (let i = 0; i < 12; i++) {
      const bx = stage.ox + coords[i][0] * sc;
      const by = stage.oy + coords[i][1] * sc;
      const px = this.cx0 + (bx - this.cx0) * spread;
      const py = this.cy0 + (by - this.cy0) * spread;
      this.centers[i] = { x: px, y: py };

      const near =
        resAct &&
        mouseX != null &&
        mouseY != null &&
        Math.hypot(mouseX - px, mouseY - py) < hoverR
          ? 1
          : 0;
      const tgt = resAct ? Math.max(near, resZ) : 0;
      this.hvArr[i] += (tgt - this.hvArr[i]) * 0.16;
      this.nvArr[i] += (near - this.nvArr[i]) * 0.14;
    }
  }

  public getLogoPath(i: number, form?: SampledForm | null) {
    const cnt = (form?.shpN && form.shpN[i]) || 0;
    if (!cnt) return null;
    const id = RESEARCHER_SOURCE_IDS[i];
    const key = `${id}|${this.step.toFixed(2)}|${cnt}`;
    let entry = this.takenCache.get(key);
    if (!entry) {
      const P = this.sampleLogoPoints(id, this.step);
      const taken = new Uint8Array(P.length);
      for (let j = 0; j < cnt; j++) {
        taken[Math.min(P.length - 1, Math.round((j * P.length) / cnt))] = 1;
      }
      entry = { P, cnt, taken, k: this.radius / 46 };
      this.takenCache.set(key, entry);
    } else {
      entry.k = this.radius / 46;
    }
    return entry;
  }

  public drawOverlay(
    ctx: CanvasRenderingContext2D,
    dpr: number,
    stage: SafeStageRect,
    cfg: EngineConfig,
    form: SampledForm | null | undefined,
    resZ: number,
  ): void {
    const dr = Math.max(0.8, cfg.sz);
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#f5f5f5";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (let i = 0; i < 12; i++) {
      const v = this.hvArr[i];
      if (v < 0.02) continue;
      const cc = this.centers[i];
      const sx = cc.x;
      const sy = cc.y;

      if (resZ > 0.06) {
        ctx.globalAlpha = 0.16 * resZ * v;
        const nn = Math.max(2, Math.round(Math.hypot(sx - this.cx0, sy - this.cy0) / 14));
        for (let s = 0; s <= nn; s++) {
          const q = s / nn;
          ctx.beginPath();
          ctx.arc(
            this.cx0 + (sx - this.cx0) * q,
            this.cy0 + (sy - this.cy0) * q,
            dr,
            0,
            TAU,
          );
          ctx.fill();
        }
      }

      const nv = this.nvArr[i] || 0;
      if (!stage.isNarrow && nv > 0.04) {
        this.drawNetCard(ctx, stage, i, sx, sy, Math.min(1, nv), dr);
      }

      const L = this.getLogoPath(i, form);
      if (!L) continue;
      const ease = Math.max(0, (v - 0.25) / 0.75);
      const k = L.k * (0.55 + 0.45 * ease);
      ctx.globalAlpha = Math.min(1, ease);
      ctx.fillStyle = nv > 0.35 ? "#8beef7" : "#f5f5f5";
      for (let j = 0; j < L.P.length; j++) {
        if (L.taken[j]) continue;
        ctx.beginPath();
        ctx.arc(sx + L.P[j][0] * k, sy + L.P[j][1] * k, dr, 0, TAU);
        ctx.fill();
      }
    }

    ctx.globalAlpha = 1;
    ctx.restore();
  }

  private drawNetCard(
    ctx: CanvasRenderingContext2D,
    stage: SafeStageRect,
    i: number,
    sx: number,
    sy: number,
    amt: number,
    dr: number,
  ) {
    const id = RESEARCHER_SOURCE_IDS[i];
    const labels = SOURCE_LABELS[id];
    const ang = Math.atan2(sy - this.cy0, sx - this.cx0);
    const len = stage.size * 0.14 * amt;
    const w = 108;
    const h = 56;
    const ex = Math.max(
      stage.left + w / 2 + 8,
      Math.min(stage.right - w / 2 - 8, sx + Math.cos(ang) * len),
    );
    const ey = Math.max(
      stage.top + h / 2 + 8,
      Math.min(stage.bottom - h / 2 - 8, sy + Math.sin(ang) * len),
    );

    const n = Math.max(2, Math.round(Math.hypot(ex - sx, ey - sy) / 10));
    ctx.fillStyle = "#f5f5f5";
    ctx.globalAlpha = 0.24 * amt;
    for (let s = 0; s <= n; s++) {
      const q = s / n;
      ctx.beginPath();
      ctx.arc(sx + (ex - sx) * q, sy + (ey - sy) * q, dr, 0, TAU);
      ctx.fill();
    }

    const x = Math.round(ex - w / 2) + 0.5;
    const y = Math.round(ey - h / 2) + 0.5;
    ctx.save();
    ctx.globalAlpha = Math.min(0.94, amt * 1.15);
    drawRoundedRectPath(ctx, x, y, w, h, 6);
    ctx.fillStyle = "rgba(5,5,5,0.94)";
    ctx.fill();
    ctx.strokeStyle = "rgba(139,238,247,0.55)";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = "#f5f5f5";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.font = "10px 'Fragment Mono', ui-monospace, monospace";
    ctx.fillText(id.toUpperCase(), x + 10, y + 18);
    ctx.fillStyle = "#a8a8a6";
    ctx.fillText(labels.join(" · "), x + 10, y + 36);
    ctx.restore();
  }
}
