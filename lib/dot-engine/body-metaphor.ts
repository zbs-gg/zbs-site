import type { BodyPoint, SafeStageRect, SampledForm, SampledPoint } from "./types";

const TAU = Math.PI * 2;
const POOL_SIZE = 3000;

export function buildFallbackBodyPoints(): BodyPoint[] {
  const pts: BodyPoint[] = [];
  for (let i = 0; i < POOL_SIZE; i++) {
    const u0 = ((i * 2654435761) >>> 0) / 4294967296;
    const v0 = (((i + 97) * 2246822519) >>> 0) / 4294967296;
    const x = 0.25 + u0 * 0.5;
    const y = 0.14 + v0 * 0.74;
    const dx = (x - 0.5) / 0.22;
    const dyHead = (y - 0.31) / 0.16;
    const dyTorso = (y - 0.66) / 0.26;
    const inHead = dx * dx + dyHead * dyHead <= 1;
    const inTorso = ((x - 0.5) / 0.28) ** 2 + dyTorso * dyTorso <= 1 && y >= 0.44;
    if (!inHead && !inTorso) {
      const ang = (i / POOL_SIZE) * TAU * 7;
      const r = 0.12 + (i % 19) * 0.008;
      pts.push({
        x: 0.5 + Math.cos(ang) * r,
        y: 0.48 + Math.sin(ang) * r * 1.4,
        l: 0.7,
        k: (i % 5) as 0 | 1 | 2 | 3 | 4,
      });
      continue;
    }
    let k: 0 | 1 | 2 | 3 | 4 = 2;
    if (Math.abs(y - 0.3) < 0.05 && Math.abs(x - 0.54) < 0.13) k = 0;
    else if (y > 0.64 && Math.abs(x - 0.55) < 0.18) k = 3;
    else if (y < 0.52) k = 1;
    else if (Math.abs(dx) > 0.85) k = 4;
    pts.push({ x, y, l: 0.75, k });
  }
  return pts;
}

export function sampleBodyFromImage(img: HTMLImageElement): BodyPoint[] {
  const S = 88;
  const oc = document.createElement("canvas");
  oc.width = S;
  oc.height = S;
  const o = oc.getContext("2d", { willReadFrequently: true });
  if (!o) return buildFallbackBodyPoints();

  const iw = img.naturalWidth || S;
  const ih = img.naturalHeight || S;
  // Cover-crop center square for balanced silhouette framing
  const side = Math.min(iw, ih);
  const sx = Math.max(0, (iw - side) / 2);
  const sy = Math.max(0, (ih - side) / 2);
  o.clearRect(0, 0, S, S);
  o.drawImage(img, sx, sy, side, side, 0, 0, S, S);

  const d = o.getImageData(0, 0, S, S).data;
  const lum = new Float32Array(S * S);
  for (let i = 0; i < S * S; i++) {
    lum[i] = (0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]) / 255;
  }

  const THR = 0.13;
  const on = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < S && y < S && lum[y * S + x] > THR;

  const raw: BodyPoint[] = [];
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const l = lum[y * S + x];
      if (l <= THR) continue;
      const u = (x + 0.5) / S;
      const v = (y + 0.5) / S;
      const edge = !(on(x - 1, y) && on(x + 1, y) && on(x, y - 1) && on(x, y + 1));
      let k: 0 | 1 | 2 | 3 | 4;
      const ex = (u - 0.54) / 0.15;
      const ey = (v - 0.32) / 0.06;
      const hx = (u - 0.55) / 0.21;
      const hy = (v - 0.72) / 0.11;
      if (edge) k = 4; // doctor -> outer contour
      else if (ex * ex + ey * ey < 1) k = 0; // eye -> eyes
      else if (hx * hx + hy * hy < 1) k = 3; // researcher -> hands
      else if (v < 0.56) k = 1; // atlas -> head/mind
      else k = 2; // pulse -> chest/core
      raw.push({ x: u, y: v, l: Math.min(1, (l - THR) / 0.7), k });
    }
  }

  if (raw.length < 120) return buildFallbackBodyPoints();

  const out: BodyPoint[] = [];
  for (let i = 0; i < POOL_SIZE; i++) {
    out.push(raw[Math.floor((i * raw.length) / POOL_SIZE)]);
  }
  return out;
}

export function buildOneBodyForm(
  bodyPts: BodyPoint[],
  stage: SafeStageRect,
): SampledForm {
  const bs = Math.floor(Math.min(stage.stageW * 0.9, stage.stageH * 0.92));
  const t: SampledPoint[] = bodyPts.map((b, i) => ({
    x: stage.cx + (b.x - 0.5) * bs,
    y: stage.cy + (b.y - 0.5) * bs,
    a: 0.35 + 0.65 * b.l,
    s: 0.85 + b.l * 0.85,
    big: 0,
    r: 0,
    g: `body_${b.k}`,
    gi: b.k,
    u: i / bodyPts.length,
  }));
  return { id: "one-body", t };
}

export function teamFigureLayout(stage: SafeStageRect, j: number) {
  const sp = stage.isNarrow ? (stage.w - 48) / 4.8 : stage.stageW / 5.1;
  const size = stage.isNarrow
    ? Math.floor(sp * 0.86)
    : Math.min(sp * 0.88, stage.stageH * 0.48);
  return {
    x: stage.cx + (j - 2) * sp,
    y: stage.cy,
    size,
  };
}

export function buildHarnessTeamForm(
  bodyPts: BodyPoint[],
  stage: SafeStageRect,
): SampledForm {
  const layouts = [0, 1, 2, 3, 4].map((j) => teamFigureLayout(stage, j));
  const t: SampledPoint[] = bodyPts.map((b, i) => {
    const figIdx = i % 5;
    const L = layouts[figIdx];
    return {
      x: L.x + (b.x - 0.5) * L.size,
      y: L.y + (b.y - 0.5) * L.size,
      a: (0.3 + 0.7 * b.l) * (figIdx === 2 ? 1 : 0.84),
      s: 0.65 + b.l * 0.48,
      big: 0,
      r: 0,
      g: `team_${b.k}`,
      gi: b.k,
      u: i / bodyPts.length,
    };
  });
  return { id: "harness-team", t };
}

export function drawTeamFlows(
  ctx: CanvasRenderingContext2D,
  dpr: number,
  stage: SafeStageRect,
  T: number,
  vis: number,
  reducedMotion: boolean,
): void {
  if (vis <= 0.03) return;
  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.globalCompositeOperation = "source-over";

  for (let j = 0; j < 4; j++) {
    const A = teamFigureLayout(stage, j);
    const B = teamFigureLayout(stage, j + 1);
    const y0 = A.y - A.size * 0.22;
    const y1 = B.y - B.size * 0.22;
    const x0 = A.x + A.size * 0.28;
    const x1 = B.x - B.size * 0.28;
    const cxm = (x0 + x1) / 2;
    const cym = Math.max(stage.top + 12, Math.min(y0, y1) - A.size * 0.16);
    const n = 22;

    for (let i = 0; i <= n; i++) {
      const s = i / n;
      const u = 1 - s;
      const x = u * u * x0 + 2 * u * s * cxm + s * s * x1;
      const y = u * u * y0 + 2 * u * s * cym + s * s * y1;
      let k = 0;
      if (!reducedMotion) {
        let e = s - ((T * 0.24 + j * 0.17) % 1);
        if (e < 0) e += 1;
        k = e < 0.2 ? 1 - e / 0.2 : 0;
      }
      ctx.fillStyle = k > 0.35 ? "#8beef7" : "#f5f5f5";
      ctx.globalAlpha = (0.14 + 0.76 * k) * vis;
      const r = 0.85 + 1.1 * k;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
    }
  }

  // Baseline floor connecting all 5 team seats
  const L0 = teamFigureLayout(stage, 0);
  const L4 = teamFigureLayout(stage, 4);
  const fy = Math.min(stage.bottom - 8, L0.y + L0.size * 0.5 + 10);
  const xStart = L0.x - L0.size * 0.45;
  const xEnd = L4.x + L4.size * 0.45;
  const count = Math.max(8, Math.round((xEnd - xStart) / 14));
  ctx.fillStyle = "#f5f5f5";
  ctx.globalAlpha = 0.22 * vis;
  for (let i = 0; i <= count; i++) {
    const x = xStart + ((xEnd - xStart) * i) / count;
    ctx.beginPath();
    ctx.arc(x, fy, 0.9, 0, TAU);
    ctx.fill();
  }

  ctx.globalAlpha = 1;
  ctx.restore();
}
