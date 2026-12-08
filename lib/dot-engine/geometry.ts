import type {
  EngineConfig,
  GeoDot,
  GeoSpec,
  GeoStroke,
  SafeStageRect,
  SampledForm,
  SampledPoint,
} from "./types";

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;

export function computeSafeStage(w: number, h: number): SafeStageRect {
  const isNarrow = w < 1024;
  if (!isNarrow) {
    const wSide = Math.round(Math.max(210, Math.min(260, w * 0.185)));
    const gap = w >= 1180 ? 32 : 24;
    const left = 52 + wSide + gap;
    const right = Math.max(left + 200, w - left);
    const top = 92;
    const bottom = Math.max(top + 200, h - 140);
    const stageW = right - left;
    const stageH = bottom - top;
    const cx = w / 2;
    const cy = top + stageH / 2;
    const size = Math.floor(Math.min(stageW, stageH) * 0.9);
    return {
      w,
      h,
      isNarrow: false,
      wSide,
      left,
      right,
      top,
      bottom,
      stageW,
      stageH,
      cx,
      cy,
      size,
      ox: cx - size / 2,
      oy: cy - size / 2,
    };
  }

  const left = 16;
  const right = Math.max(left + 120, w - 16);
  const top = 64;
  const bottom = Math.max(top + 160, Math.round(h * 0.48));
  const stageW = right - left;
  const stageH = bottom - top;
  const cx = w / 2;
  const cy = top + stageH / 2;
  const size = Math.floor(Math.min(stageW, stageH) * 0.88);
  return {
    w,
    h,
    isNarrow: true,
    wSide: 0,
    left,
    right,
    top,
    bottom,
    stageW,
    stageH,
    cx,
    cy,
    size,
    ox: cx - size / 2,
    oy: cy - size / 2,
  };
}

function arc(
  cx: number,
  cy: number,
  r: number,
  a0: number,
  a1: number,
  n?: number,
): Array<[number, number]> {
  const steps = n ?? Math.max(10, Math.round((Math.abs(a1 - a0) * r) / 8));
  const o: Array<[number, number]> = [];
  for (let i = 0; i <= steps; i++) {
    const a = a0 + ((a1 - a0) * i) / steps;
    o.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return o;
}

function circ(cx: number, cy: number, r: number): Array<[number, number]> {
  return arc(cx, cy, r, 0, TAU);
}

function qb(
  p0: [number, number],
  c1: [number, number],
  p1: [number, number],
  n = 20,
): Array<[number, number]> {
  const o: Array<[number, number]> = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const u = 1 - t;
    o.push([
      u * u * p0[0] + 2 * u * t * c1[0] + t * t * p1[0],
      u * u * p0[1] + 2 * u * t * c1[1] + t * t * p1[1],
    ]);
  }
  return o;
}

function cr(pts: Array<[number, number]>, n = 14): Array<[number, number]> {
  const o: Array<[number, number]> = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let j = i ? 1 : 0; j <= n; j++) {
      const t = j / n;
      const t2 = t * t;
      const t3 = t2 * t;
      o.push([
        0.5 *
          (2 * p1[0] +
            (-p0[0] + p2[0]) * t +
            (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
            (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 *
          (2 * p1[1] +
            (-p0[1] + p2[1]) * t +
            (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
            (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      ]);
    }
  }
  return o;
}

function sqr(cx: number, cy: number, s: number): Array<[number, number]> {
  const h = s / 2;
  return [
    [cx - h, cy - h],
    [cx + h, cy - h],
    [cx + h, cy + h],
    [cx - h, cy + h],
  ];
}

function dia(cx: number, cy: number, h: number): Array<[number, number]> {
  return [
    [cx, cy - h],
    [cx + h, cy],
    [cx, cy + h],
    [cx - h, cy],
  ];
}

function rho(
  cx: number,
  cy: number,
  a: number,
  h: number,
): Array<[number, number]> {
  return [
    [cx, cy - h],
    [cx + a, cy],
    [cx, cy + h],
    [cx - a, cy],
  ];
}

function tri(cx: number, cy: number, s: number): Array<[number, number]> {
  return [
    [cx, cy - s * 0.62],
    [cx + s * 0.55, cy + s * 0.38],
    [cx - s * 0.55, cy + s * 0.38],
  ];
}

function spark(cx: number, cy: number, R: number): Array<[number, number]> {
  const t: Array<[number, number]> = [
    [cx, cy - R],
    [cx + R, cy],
    [cx, cy + R],
    [cx - R, cy],
  ];
  let o: Array<[number, number]> = [];
  for (let i = 0; i < 4; i++) {
    const a = t[i];
    const b = t[(i + 1) % 4];
    const m: [number, number] = [
      cx + (a[0] + b[0] - 2 * cx) * 0.14,
      cy + (a[1] + b[1] - 2 * cy) * 0.14,
    ];
    o = o.concat(qb(a, m, b, 14));
  }
  return o;
}

function S(
  pts: Array<[number, number]>,
  cls: 0 | 1 | 2 = 0,
  closed = false,
  g: string | 0 = 0,
  gi = 0,
  cx?: number,
  cy?: number,
): GeoStroke {
  return { p: pts, c: cls, x: closed, g, gi, cx, cy };
}

export function researcherShapeCoords(cfg: EngineConfig): Array<[number, number]> {
  const B: Array<[number, number]> = [
    [810, 468],
    [740, 315],
    [631, 211],
    [500, 175],
    [369, 211],
    [260, 315],
    [190, 468],
    [690, 456],
    [608, 353],
    [500, 315],
    [392, 353],
    [310, 456],
  ];
  return B.map((p, i) => {
    const r = i < 7 ? cfg.rsp : cfg.rw2;
    return [500 + (p[0] - 500) * r, 500 + (p[1] - 500) * r];
  });
}

export function buildAllGeo(cfg: EngineConfig): Record<string, GeoSpec> {
  const G: Record<string, GeoSpec> = {};

  // 02 pulse-atlas (EKG + pulse ring + layered Atlas open-loop terrain)
  {
    const s: GeoStroke[] = [];
    const d: GeoDot[] = [];
    s.push(S(circ(500, 500, 345), 1));
    s.push(S([[85, 500], [915, 500]], 1));
    s.push(S([[500, 85], [500, 915]], 1));
    // Atlas diamond layers floating at top and bottom of Pulse core
    [210, 136].forEach((a, k) =>
      s.push(S(rho(500, 215, a, a * 0.44), 1, true, "lay", k, 500, 215)),
    );
    s.push(S(rho(500, 785, 210, 92), 1, true, "lay", 2, 500, 785));
    // Pulse EKG wave + anchor bookmark
    s.push(S([[185, 500], [290, 500]], 0, false, "ekg", 0));
    s.push(S([[290, 500], [305, 452], [320, 500]], 0, false, "ekg", 1));
    s.push(
      S(
        cr([
          [320, 500],
          [352, 500],
          [405, 302],
          [462, 655],
          [508, 468],
          [532, 527],
          [558, 500],
        ]),
        0,
        false,
        "ekg",
        2,
      ),
    );
    s.push(S(circ(680, 500, 122), 0, false, "rot", 0, 680, 500));
    s.push(
      S(
        [
          [645, 452],
          [645, 552],
          [680, 518],
          [715, 552],
          [715, 452],
        ],
        0,
        true,
        "bm",
      ),
    );
    d.push([175, 500, 10], [500, 215, 8, "lay", 0], [500, 785, 8, "lay", 2]);
    G["pulse-atlas"] = { id: "pulse-atlas", s, d };
  }

  // 03 eye
  {
    const s: GeoStroke[] = [];
    const d: GeoDot[] = [];
    s.push(S(qb([330, 500], [500, 310], [670, 500], 30), 0));
    s.push(S(qb([330, 500], [500, 690], [670, 500], 30), 0));
    s.push(S(circ(500, 500, 95), 0, false, "iris", 0, 500, 500));
    s.push(S(arc(500, 500, 175, 138 * DEG, 222 * DEG), 0, false, "rip", 1, 500, 500));
    s.push(S(arc(500, 500, 175, -42 * DEG, 42 * DEG), 0, false, "rip", 1, 500, 500));
    s.push(S(arc(500, 500, 245, 142 * DEG, 218 * DEG), 0, false, "rip", 2, 500, 500));
    s.push(S(arc(500, 500, 245, -38 * DEG, 38 * DEG), 0, false, "rip", 2, 500, 500));
    s.push(S(arc(500, 500, 330, 100 * DEG, 170 * DEG), 1, false, "rip", 3, 500, 500));
    s.push(S(arc(500, 500, 330, 190 * DEG, 260 * DEG), 1, false, "rip", 3, 500, 500));
    s.push(S(arc(500, 500, 330, -80 * DEG, -10 * DEG), 1, false, "rip", 3, 500, 500));
    s.push(S(arc(500, 500, 330, 10 * DEG, 80 * DEG), 1, false, "rip", 3, 500, 500));
    s.push(S([[500, 105], [500, 385]], 1));
    s.push(S([[500, 615], [500, 895]], 1));
    s.push(S([[85, 500], [140, 500]], 1));
    s.push(S([[860, 500], [915, 500]], 1));
    d.push([500, 500, 26, "pup"], [140, 500, 11], [860, 500, 11]);
    G["eye"] = { id: "eye", s, d };
  }

  // 04 researcher
  {
    const s: GeoStroke[] = [];
    let sh = 0;
    const sc12 = researcherShapeCoords(cfg);
    const outer = sc12.slice(0, 7);
    const inner = sc12.slice(7);
    const oT = ["tri", "dia", "cir", "sqr", "cir", "dia", "tri"] as const;
    const iT = ["cir", "tri", "cir", "tri", "cir"] as const;
    const mk = (t: string, p: [number, number]) => {
      if (t === "cir") s.push(S(circ(p[0], p[1], 23), 0, false, "shp", sh++));
      else if (t === "sqr") s.push(S(sqr(p[0], p[1], 42), 0, true, "shp", sh++));
      else if (t === "dia") s.push(S(dia(p[0], p[1], 29), 0, true, "shp", sh++));
      else s.push(S(tri(p[0], p[1], 46), 0, true, "shp", sh++));
    };
    outer.forEach((p, k) => mk(oT[k], p));
    inner.forEach((p, k) => mk(iT[k], p));
    const src = [6, 11, 10, 9, 8, 7, 0].map((i) => sc12[i]);
    src.forEach((p, k) => {
      const cls: 0 | 1 = k === 0 || k === 6 ? 1 : 0;
      const ex = 492 + k * 2.67;
      s.push(
        S(
          qb([p[0], p[1] + 30], [500 + (p[0] - 500) * 0.28, 480], [ex, 602], 26),
          cls,
          false,
          "conv",
          k,
        ),
      );
    });
    s.push(S(circ(500, 620, 11), 0, false, "node", 0, 500, 620));
    const nY = 790 + cfg.ndy;
    const nR = 98 * cfg.nsz;
    s.push(S(circ(500, nY, nR), 2, false, "rot", 0, 500, nY));
    s.push(S(spark(500, nY, nR * 0.55), 0, false, "spk", 0, 500, nY));
    s.push(S([[150, 505], [186, 505]], 0));
    s.push(S([[814, 505], [850, 505]], 0));
    s.push(S([[200, 505], [800, 505]], 1));
    [
      [289, 505],
      [716, 505],
    ].forEach((p, k) => {
      s.push(S([[p[0] - 8, p[1]], [p[0] + 8, p[1]]], 1, false, "twk", k));
      s.push(S([[p[0], p[1] - 8], [p[0], p[1] + 8]], 1, false, "twk", k));
    });
    s.push(S([[500, 85], [500, 598]], 1));
    G["researcher"] = { id: "researcher", s, d: [] };
  }

  // 05 zbs-index — dated deterministic catalog ledger (source -> fact -> stamp, keeping dead rows visible)
  {
    const s: GeoStroke[] = [];
    const d: GeoDot[] = [];
    const brackets: Array<[number, number, number, number]> = [
      [135, 145, 1, 1],
      [865, 145, -1, 1],
      [135, 855, 1, -1],
      [865, 855, -1, -1],
    ];
    for (const [cx, cy, sx, sy] of brackets) {
      s.push(S([[cx, cy], [cx + sx * 42, cy]], 1));
      s.push(S([[cx, cy], [cx, cy + sy * 42]], 1));
    }

    s.push(S([[175, 232], [825, 232]], 1));
    s.push(S([[175, 768], [825, 768]], 1));
    s.push(S([[308, 232], [308, 768]], 1));
    d.push([228, 192, 9], [520, 192, 9], [762, 192, 9]);

    const rowYs = [302, 396, 490, 584, 678];
    rowYs.forEach((y, rowIdx) => {
      if (rowIdx === 3) {
        // Muted deleted/archived MCP Registry entry kept visible
        s.push(S(dia(228, y, 18), 1, true, "idx_dead", rowIdx));
        s.push(S([[256, y], [292, y]], 1));
        s.push(S([[362, y], [475, y]], 1));
        s.push(S([[525, y], [618, y]], 1));
        s.push(S(sqr(762, y, 30), 1, true));
      } else {
        s.push(S(circ(228, y, 20), 0, false, "idx_src", rowIdx, 228, y));
        s.push(S([[256, y], [344, y]], 0, false, "idx_link", rowIdx));
        s.push(S([[362, y], [688, y]], 0, false, "idx_row", rowIdx));
        s.push(S(sqr(762, y, 30), 0, true, "idx_stamp", rowIdx, 762, y));
        d.push([762, y, 7, "idx_dot", rowIdx]);
      }
    });

    s.push(S(dia(500, 822, 24), 0, true, "idx_hash", 0, 500, 822));
    d.push([500, 822, 8, "idx_hash", 0]);
    G["zbs-index"] = { id: "zbs-index", s, d };
  }

  // 06 harness-doctor (stethoscope core)
  {
    const s: GeoStroke[] = [];
    const d: GeoDot[] = [];
    s.push(S(circ(500, 500, 340), 1));
    [
      [
        [500, 130],
        [500, 160],
      ],
      [
        [500, 840],
        [500, 870],
      ],
      [
        [130, 500],
        [160, 500],
      ],
      [
        [840, 500],
        [870, 500],
      ],
    ].forEach((p) => s.push(S(p as Array<[number, number]>, 1)));
    s.push(S(circ(330, 250, 13), 0, false, "tube", 0));
    s.push(S(circ(530, 250, 13), 0, false, "tube", 0));
    s.push(S(cr([[330, 263], [318, 320], [300, 358], [300, 395]]), 0, false, "tube", 0));
    s.push(S(cr([[530, 263], [542, 320], [560, 358], [560, 395]]), 0, false, "tube", 0));
    s.push(S(arc(430, 395, 130, Math.PI, 0), 0, false, "tube", 1));
    d.push([430, 538, 8]);
    s.push(S([[430, 548], [430, 582]], 0, false, "tube", 2));
    s.push(
      S(
        cr([
          [430, 582],
          [436, 678],
          [496, 738],
          [590, 748],
          [660, 733],
          [716, 692],
        ]),
        0,
        false,
        "tube",
        3,
      ),
    );
    s.push(S(circ(748, 668, 40), 0, false, "chest", 0, 748, 668));
    s.push(S(circ(748, 668, 16), 0, false, "chest", 0, 748, 668));
    s.push(S(circ(688, 412, 22), 0, false, "twk", 0));
    s.push(S(circ(622, 545, 22), 0, false, "twk", 1));
    s.push(S(circ(798, 528, 22), 0, false, "twk", 2));
    s.push(S([[678, 432], [632, 525]], 0));
    s.push(S([[703, 428], [783, 512]], 0));
    s.push(S([[791, 549], [765, 630]], 0));
    G["harness-doctor"] = { id: "harness-doctor", s, d };
  }

  // 06 cartographer — clean topographic contour loops + hypothesis route & falsifier
  {
    const s: GeoStroke[] = [];
    const d: GeoDot[] = [];
    const contour = (rx: number, ry: number, skewX: number, skewY: number, cls: 0 | 1, gi: number) => {
      const pts: Array<[number, number]> = [];
      const steps = 44;
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * TAU;
        const wobble =
          1 +
          0.08 * Math.sin(a * 2 + gi * 0.7) +
          0.05 * Math.cos(a * 3 - gi * 0.5);
        pts.push([
          500 + skewX + Math.cos(a) * rx * wobble,
          500 + skewY + Math.sin(a) * ry * wobble,
        ]);
      }
      s.push(S(pts, cls, true, "topo", gi, 500 + skewX, 500 + skewY));
    };

    contour(345, 275, 0, 0, 1, 0);
    contour(265, 205, -14, 10, 0, 1);
    contour(180, 138, 12, -8, 0, 2);
    contour(96, 74, -4, 4, 0, 3);

    // Support vs Counter-evidence branches meeting at falsifier pivot (500, 500)
    s.push(S(qb([215, 635], [340, 420], [500, 500], 28), 0, false, "route", 0));
    s.push(S(qb([785, 365], [660, 580], [500, 500], 28), 0, false, "route", 1));

    // 4 faint corner calibration brackets
    const bLen = 48;
    const corners: Array<[number, number, number, number]> = [
      [120, 140, 1, 1],
      [880, 140, -1, 1],
      [120, 860, 1, -1],
      [880, 860, -1, -1],
    ];
    for (const [cx, cy, sx, sy] of corners) {
      s.push(S([[cx, cy], [cx + sx * bLen, cy]], 1));
      s.push(S([[cx, cy], [cx, cy + sy * bLen]], 1));
    }

    d.push(
      [215, 635, 13, "twk", 0],
      [785, 365, 13, "twk", 1],
      [500, 500, 16, "fals", 0],
    );
    G["cartographer"] = { id: "cartographer", s, d };
  }

  return G;
}

export function sampleIcon(
  spec: GeoSpec,
  size: number,
  ox: number,
  oy: number,
  cfg: EngineConfig,
): SampledForm {
  const sc = size / 1000;
  const t: SampledPoint[] = [];

  for (const sk of spec.s) {
    const step = Math.max(
      2.5,
      (cfg.sp * (sk.c === 1 ? 2 : sk.c === 2 ? 2.7 : 1)) /
        (sk.g === "shp" ? Math.max(0.5, cfg.rdn) : 1),
    );
    const a = sk.c === 1 ? 0.5 : 1;
    const sm = sk.c === 2 ? 1.55 : 1;
    const P2 = sk.x ? sk.p.concat([sk.p[0]]) : sk.p;
    let total = 0;
    for (let k = 1; k < P2.length; k++) {
      total += Math.hypot(
        (P2[k][0] - P2[k - 1][0]) * sc,
        (P2[k][1] - P2[k - 1][1]) * sc,
      );
    }
    const cx2 = sk.cx != null ? ox + sk.cx * sc : null;
    const cy2 = sk.cy != null ? oy + sk.cy * sc : null;

    const emit = (x: number, y: number, dist: number) => {
      const d: SampledPoint = {
        x,
        y,
        a,
        s: sm,
        big: 0,
        r: 0,
        g: sk.g,
        gi: sk.gi,
        u: total > 0 ? dist / total : 0,
      };
      if (cx2 != null && cy2 != null) {
        const vx = x - cx2;
        const vy = y - cy2;
        const vl2 = Math.hypot(vx, vy) || 1;
        d.cx = cx2;
        d.cy = cy2;
        d.nx = vx / vl2;
        d.ny = vy / vl2;
      }
      t.push(d);
    };

    let px = ox + P2[0][0] * sc;
    let py = oy + P2[0][1] * sc;
    let dist = 0;
    emit(px, py, 0);
    let acc = 0;
    for (let k = 1; k < P2.length; k++) {
      const qx = ox + P2[k][0] * sc;
      const qy = oy + P2[k][1] * sc;
      let dx = qx - px;
      let dy = qy - py;
      let dd = Math.hypot(dx, dy);
      while (acc + dd >= step && dd > 0.0001) {
        const tt = (step - acc) / dd;
        px += dx * tt;
        py += dy * tt;
        dist += step - acc;
        emit(px, py, dist);
        dx = qx - px;
        dy = qy - py;
        dd = Math.hypot(dx, dy);
        acc = 0;
      }
      acc += dd;
      dist += dd;
      px = qx;
      py = qy;
    }
  }

  for (const dd of spec.d) {
    t.push({
      x: ox + dd[0] * sc,
      y: oy + dd[1] * sc,
      a: 1,
      s: 1,
      big: 1,
      r: Math.max(2.5, dd[2] * sc),
      g: dd[3] || 0,
      gi: dd[4] || 0,
      u: 0,
    });
  }

  const shpN: Record<number, number> = {};
  for (const d of t) {
    if (d.g === "shp") {
      const gk = d.gi | 0;
      d.si2 = shpN[gk] || 0;
      shpN[gk] = d.si2 + 1;
    }
  }

  return { id: spec.id, t, shpN };
}

export function animatePoint(
  id: string,
  d: SampledPoint,
  T: number,
  m: number,
  stage: SafeStageRect,
  mouseX: number | null,
  mouseY: number | null,
  A: { dx: number; dy: number; da: number; ds: number },
): void {
  const g = d.g;
  if (!g) return;
  const frac = (v: number) => v - Math.floor(v);
  const rot = (sp: number) => {
    if (d.tx == null || d.ty == null || d.cx == null || d.cy == null) return;
    const a = T * sp * Math.min(1, m * 2);
    const px = d.tx - d.cx;
    const py = d.ty - d.cy;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    A.dx = px * ca - py * sa - px;
    A.dy = px * sa + py * ca - py;
  };

  if (id === "pulse-atlas") {
    if (g === "ekg") {
      const uu = (d.gi + d.u) / 3;
      let e = uu - frac(T * 0.36);
      if (e < 0) e += 1;
      if (e < 0.1) {
        const k = 1 - e / 0.1;
        A.da = m * 0.85 * k;
        A.ds = 1 + m * k;
      }
    } else if (g === "rot") {
      rot(0.3);
    } else if (g === "bm") {
      A.dy = m * 4 * Math.sin(T * 1.3);
    } else if (g === "lay") {
      A.dy = m * 5 * Math.sin(T * 1.15 - d.gi * 0.6);
    }
  } else if (id === "eye") {
    if (g === "rip" && d.nx != null && d.ny != null) {
      const s = Math.sin(T * 1.9 - d.gi * 1.15);
      A.dx = d.nx * m * 6 * s;
      A.dy = d.ny * m * 6 * s;
      A.da = m * 0.3 * Math.sin(T * 1.9 - d.gi * 1.15 + 0.8);
    } else if (g === "pup" && d.tx != null && d.ty != null) {
      const mx = mouseX != null ? mouseX : stage.cx;
      const my = mouseY != null ? mouseY : stage.cy;
      const ox = mx - d.tx;
      const oy = my - d.ty;
      const L = Math.hypot(ox, oy) || 1;
      const cl = Math.min(1, L / (stage.size * 0.4));
      const mo = stage.size * 0.04;
      A.dx = (ox / L) * mo * cl;
      A.dy = (oy / L) * mo * cl;
    } else if (g === "iris") {
      A.dx = m * 3.5 * Math.sin(T * 0.55);
      A.dy = m * 2 * Math.sin(T * 0.85);
    }
  } else if (id === "researcher") {
    if (g === "shp") A.dy = m * 5 * Math.sin(T * 1.05 + d.gi * 0.8);
    else if (g === "conv") {
      const hd = 1 - frac(T * 0.32 + d.gi * 0.14);
      let e = d.u - hd;
      if (e < 0) e += 1;
      if (e < 0.1) {
        const k = 1 - e / 0.1;
        A.da = m * 0.8 * k;
        A.ds = 1 + m * k;
      }
    } else if (g === "node") {
      const p2 = Math.max(0, Math.sin(T * 2.6));
      A.ds = 1 + m * 0.5 * p2;
      A.da = m * 0.3 * p2;
    } else if (g === "rot") rot(0.22);
    else if (g === "spk" && d.nx != null && d.ny != null) {
      const p2 = Math.sin(T * 2.3);
      A.ds = 1 + m * 0.45 * (0.5 + 0.5 * p2);
      A.da = m * 0.35 * p2;
      A.dx = d.nx * m * 4 * p2;
      A.dy = d.ny * m * 4 * p2;
    } else if (g === "twk") {
      A.da = m * 0.4 * Math.sin(T * 1.8 + d.gi * 2.3);
    }
  } else if (id === "zbs-index") {
    if (g === "idx_link") {
      const hd = frac(T * 0.36 + d.gi * 0.19);
      let e = d.u - hd;
      if (e < 0) e += 1;
      if (e < 0.14) {
        const k = 1 - e / 0.14;
        A.da = m * 0.85 * k;
        A.ds = 1 + m * 0.9 * k;
      }
    } else if (g === "idx_row") {
      const hd = frac(T * 0.28 + d.gi * 0.21);
      let e = d.u - hd;
      if (e < 0) e += 1;
      if (e < 0.14) {
        const k = 1 - e / 0.14;
        A.da = m * 0.55 * k;
        A.ds = 1 + m * 0.45 * k;
      }
    } else if (g === "idx_dot" || g === "idx_hash") {
      const p2 = 0.5 + 0.5 * Math.sin(T * 2.2 + d.gi * 1.1);
      A.ds = 1 + m * 0.35 * p2;
      A.da = m * 0.3 * p2;
    } else if (g === "idx_src") {
      A.da = m * 0.25 * Math.sin(T * 1.7 + d.gi * 1.3);
    }
  } else if (id === "harness-doctor") {
    if (g === "tube") {
      const uu = (d.gi + d.u) / 4;
      let e = uu - frac(T * 0.3);
      if (e < 0) e += 1;
      if (e < 0.12) {
        const k = 1 - e / 0.12;
        A.da = m * 0.7 * k;
        A.ds = 1 + m * 0.7 * k;
      }
    } else if (g === "chest" && d.nx != null && d.ny != null) {
      const bt = frac(T * 0.3);
      let b = 0;
      if (bt > 0.86) b = Math.sin(((bt - 0.86) / 0.14) * Math.PI);
      A.dx = d.nx * m * 5 * b;
      A.dy = d.ny * m * 5 * b;
      A.da = m * 0.4 * b;
    } else if (g === "twk") {
      A.da = m * 0.4 * Math.sin(T * 1.7 + d.gi * 2.2);
    }
  } else if (id === "cartographer") {
    if (g === "topo" && d.nx != null && d.ny != null) {
      const s = Math.sin(T * 1.1 - d.gi * 0.7);
      A.dx = d.nx * m * 3.2 * s;
      A.dy = d.ny * m * 3.2 * s;
    } else if (g === "route") {
      const hd = frac(T * 0.34 + d.gi * 0.5);
      let e = d.u - hd;
      if (e < 0) e += 1;
      if (e < 0.14) {
        const k = 1 - e / 0.14;
        A.da = m * 0.75 * k;
        A.ds = 1 + m * 0.9 * k;
      }
    } else if (g === "fals") {
      const p2 = Math.max(0, Math.sin(T * 2.1));
      A.ds = 1 + m * 0.35 * p2;
    } else if (g === "twk") {
      A.da = m * 0.35 * Math.sin(T * 1.6 + d.gi * 1.8);
    }
  }
}

const HD_LABELS = ["chats", "harness", "plugins", "MCP", "skills", "context"] as const;
const HD_CYCLE = ["problem", "hypothesis", "test", "fix", "result"] as const;

export function drawHarnessDoctorOverlay(
  ctx: CanvasRenderingContext2D,
  dpr: number,
  stage: SafeStageRect,
  T: number,
  vis: number,
  cfg: EngineConfig,
  mouseX: number | null,
  mouseY: number | null,
  reducedMotion: boolean,
): number {
  if (vis < 0.04) return 0;
  const cx0 = stage.cx;
  const cy0 = stage.cy;
  const dr = Math.max(0.8, cfg.sz);
  const nodeR = Math.min(stage.stageW, stage.stageH) * 0.39;
  const activePhase = reducedMotion ? 0 : Math.floor(((T * 0.16) % 1) * HD_CYCLE.length);

  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.globalCompositeOperation = "source-over";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // 6 nodes rotated 30 deg: -60, 0, +60, +120, 180, +240 (avoiding 12:00 & 6:00)
  const angles = [-60, 0, 60, 120, 180, 240];
  for (let i = 0; i < 6; i++) {
    const ang = angles[i] * DEG;
    const nx = cx0 + Math.cos(ang) * nodeR;
    const ny = cy0 + Math.sin(ang) * nodeR;
    const hovered =
      mouseX != null &&
      mouseY != null &&
      Math.hypot(mouseX - nx, mouseY - ny) < (stage.isNarrow ? 32 : 48);

    // Dotted converging line
    const dist = Math.hypot(nx - cx0, ny - cy0);
    const steps = Math.max(4, Math.round(dist / 14));
    ctx.fillStyle = "#f5f5f5";
    ctx.globalAlpha = (hovered ? 0.35 : 0.14) * vis;
    for (let s = 2; s < steps - 1; s++) {
      const q = s / steps;
      ctx.beginPath();
      ctx.arc(cx0 + (nx - cx0) * q, cy0 + (ny - cy0) * q, dr * 0.75, 0, TAU);
      ctx.fill();
    }

    // Node dot
    ctx.fillStyle = hovered ? "#8beef7" : "#f5f5f5";
    ctx.globalAlpha = (hovered ? 0.95 : 0.65) * vis;
    ctx.beginPath();
    ctx.arc(nx, ny, dr * (hovered ? 2.1 : 1.5), 0, TAU);
    ctx.fill();

    // Label strictly inside Z_STAGE
    const dy = ny < cy0 ? -15 : 15;
    const lx = Math.max(stage.left + 32, Math.min(stage.right - 32, nx));
    const ly = Math.max(stage.top + 14, Math.min(stage.bottom - 34, ny + dy));
    ctx.font = `${stage.isNarrow ? 10 : 11}px 'Fragment Mono', ui-monospace, monospace`;
    ctx.fillStyle = hovered ? "#8beef7" : "#f5f5f5";
    ctx.globalAlpha = (hovered ? 0.95 : 0.68) * vis;
    ctx.fillText(HD_LABELS[i], lx, ly);
  }

  // Horizontal 5-phase track anchored cleanly at bottom of Z_STAGE (never over stethoscope lines)
  const trackY = stage.bottom - (stage.isNarrow ? 12 : 16);
  const trackSpan = Math.min(stage.stageW - 36, stage.isNarrow ? 290 : 380);
  const startX = cx0 - trackSpan / 2;
  ctx.font = `${stage.isNarrow ? 9 : 11}px 'Fragment Mono', ui-monospace, monospace`;
  for (let i = 0; i < HD_CYCLE.length; i++) {
    const px = startX + (trackSpan * i) / (HD_CYCLE.length - 1);
    const isActive = i === activePhase;
    ctx.fillStyle = isActive ? "#8beef7" : "#f5f5f5";
    ctx.globalAlpha = (isActive ? 0.95 : 0.42) * vis;
    ctx.fillText(HD_CYCLE[i], px, trackY);
  }

  ctx.globalAlpha = 1;
  ctx.restore();
  return activePhase;
}
