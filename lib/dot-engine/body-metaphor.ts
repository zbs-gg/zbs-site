import type { BodyPoint, SafeStageRect, SampledForm, SampledPoint } from "./types";

const TAU = Math.PI * 2;
const POOL_SIZE = 3000;

function pushCircle(
  pts: BodyPoint[],
  cx: number,
  cy: number,
  r: number,
  count: number,
  k: 0 | 1 | 2 | 3 | 4,
  l: number,
  a0 = 0,
  a1 = TAU,
): void {
  const closed = Math.abs(a1 - a0 - TAU) < 1e-4;
  for (let i = 0; i < count; i++) {
    const frac = closed ? i / count : count > 1 ? i / (count - 1) : 0;
    const a = a0 + (a1 - a0) * frac;
    pts.push({
      x: cx + Math.cos(a) * r,
      y: cy + Math.sin(a) * r,
      l,
      k,
    });
  }
}

function pushSegment(
  pts: BodyPoint[],
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  count: number,
  k: 0 | 1 | 2 | 3 | 4,
  l: number,
): void {
  for (let i = 0; i < count; i++) {
    const t = count > 1 ? i / (count - 1) : 0;
    pts.push({
      x: x0 + (x1 - x0) * t,
      y: y0 + (y1 - y0) * t,
      l,
      k,
    });
  }
}

function pushDiamond(
  pts: BodyPoint[],
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  perEdge: number,
  k: 0 | 1 | 2 | 3 | 4,
  l: number,
): void {
  const v: Array<[number, number]> = [
    [cx, cy - ry],
    [cx + rx, cy],
    [cx, cy + ry],
    [cx - rx, cy],
  ];
  for (let i = 0; i < 4; i++) {
    const a = v[i];
    const b = v[(i + 1) % 4];
    pushSegment(pts, a[0], a[1], b[0], b[1], perEdge, k, l);
  }
}

function pushCluster(
  pts: BodyPoint[],
  cx: number,
  cy: number,
  radius: number,
  count: number,
  k: 0 | 1 | 2 | 3 | 4,
  l: number,
): void {
  for (let i = 0; i < count; i++) {
    const u = ((i * 2654435761) >>> 0) / 4294967296;
    const ang = u * TAU * 3.17;
    const r = radius * Math.sqrt((i + 0.5) / count);
    pts.push({
      x: cx + Math.cos(ang) * r,
      y: cy + Math.sin(ang) * r,
      l,
      k,
    });
  }
}

/**
 * Generates 3,000 normalized points forming an abstract modular agent diagram:
 * central Pulse core (k=2), Eye optical input (k=0), Atlas orbital loops (k=1),
 * Researcher external source fan (k=3), and Doctor containment ring (k=4).
 */
export function buildAbstractAgentPoints(): BodyPoint[] {
  const pts: BodyPoint[] = [];

  // k = 2: pulse — central memory core (720 pts)
  pushCircle(pts, 0.5, 0.5, 0.045, 64, 2, 1.0);
  pushCircle(pts, 0.5, 0.5, 0.09, 128, 2, 0.92);
  pushCircle(pts, 0.5, 0.5, 0.138, 196, 2, 0.85);
  pushSegment(pts, 0.5, 0.37, 0.5, 0.63, 44, 2, 0.9);
  pushSegment(pts, 0.37, 0.5, 0.63, 0.5, 44, 2, 0.9);
  pushDiamond(pts, 0.5, 0.5, 0.075, 0.075, 32, 2, 0.96);
  pushCluster(pts, 0.5, 0.5, 0.028, 116, 2, 0.98);

  // k = 0: eye — optical capture aperture (540 pts)
  pushCircle(pts, 0.25, 0.36, 0.052, 76, 0, 0.95);
  pushCircle(pts, 0.25, 0.36, 0.088, 110, 0, 0.78);
  pushCluster(pts, 0.25, 0.36, 0.018, 34, 0, 1.0);
  pushCircle(pts, 0.25, 0.36, 0.125, 80, 0, 0.86, -0.7, 0.95);
  pushSegment(pts, 0.31, 0.39, 0.41, 0.45, 95, 0, 0.88);
  pushSegment(pts, 0.29, 0.43, 0.40, 0.48, 95, 0, 0.88);
  pushSegment(pts, 0.145, 0.33, 0.145, 0.39, 18, 0, 0.75);
  pushSegment(pts, 0.165, 0.31, 0.165, 0.41, 16, 0, 0.75);
  pushSegment(pts, 0.185, 0.34, 0.185, 0.38, 16, 0, 0.75);

  // k = 1: atlas — open-loop orbital tracker (540 pts)
  pushDiamond(pts, 0.5, 0.22, 0.145, 0.068, 45, 1, 0.92);
  pushDiamond(pts, 0.5, 0.22, 0.085, 0.038, 28, 1, 0.96);
  pushSegment(pts, 0.39, 0.25, 0.44, 0.37, 96, 1, 0.85);
  pushSegment(pts, 0.61, 0.25, 0.56, 0.37, 96, 1, 0.85);
  pushCircle(pts, 0.5, 0.152, 0.016, 56, 1, 1.0);

  // k = 3: researcher — external source fan + balance link (540 pts)
  const sources: Array<[number, number, number, number]> = [
    [0.76, 0.34, 0.62, 0.45],
    [0.8, 0.52, 0.64, 0.5],
    [0.74, 0.69, 0.61, 0.56],
  ];
  for (const [sx, sy, tx, ty] of sources) {
    pushCircle(pts, sx, sy, 0.034, 52, 3, 0.92);
    pushCluster(pts, sx, sy, 0.012, 14, 3, 0.98);
    pushSegment(pts, sx - 0.034, sy, tx, ty, 74, 3, 0.85);
  }
  pushCircle(pts, 0.28, 0.68, 0.04, 64, 3, 0.88);
  pushSegment(pts, 0.31, 0.65, 0.4, 0.58, 56, 3, 0.82);

  // k = 4: doctor — outer diagnostic containment ring (660 pts)
  pushCircle(pts, 0.5, 0.5, 0.415, 340, 4, 0.82);
  const arcSpan = (65 * Math.PI) / 180;
  for (let q = 0; q < 4; q++) {
    const mid = (Math.PI / 4) + q * (Math.PI / 2);
    pushCircle(pts, 0.5, 0.5, 0.355, 48, 4, 0.58, mid - arcSpan / 2, mid + arcSpan / 2);
  }
  pushSegment(pts, 0.5, 0.04, 0.5, 0.085, 32, 4, 0.92);
  pushSegment(pts, 0.5, 0.915, 0.5, 0.96, 32, 4, 0.92);
  pushSegment(pts, 0.04, 0.5, 0.085, 0.5, 32, 4, 0.92);
  pushSegment(pts, 0.915, 0.5, 0.96, 0.5, 32, 4, 0.92);

  while (pts.length < POOL_SIZE) {
    pts.push(pts[pts.length % 720]);
  }
  return pts.slice(0, POOL_SIZE);
}

export function buildOneBodyForm(
  bodyPts: BodyPoint[],
  stage: SafeStageRect,
): SampledForm {
  const bs = Math.floor(Math.min(stage.stageW * 0.88, stage.stageH * 0.9));
  const t: SampledPoint[] = bodyPts.map((b, i) => ({
    x: stage.cx + (b.x - 0.5) * bs,
    y: stage.cy + (b.y - 0.5) * bs,
    a: 0.35 + 0.65 * b.l,
    s: 0.85 + b.l * 0.75,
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
      a: (0.35 + 0.65 * b.l) * (figIdx === 2 ? 1 : 0.86),
      s: 0.62 + b.l * 0.45,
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

  // Baseline floor connecting all 5 team agent nodes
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
