import {
  buildFallbackBodyPoints,
  buildHarnessTeamForm,
  buildOneBodyForm,
  drawTeamFlows,
  sampleBodyFromImage,
} from "./body-metaphor";
import { getCharsetString } from "./config";
import {
  animatePoint,
  buildAllGeo,
  computeSafeStage,
  drawHarnessDoctorOverlay,
  sampleIcon,
} from "./geometry";
import { ResearcherLogos } from "./researcher-logos";
import { SCENES } from "./scenes";
import type {
  BodyPoint,
  EngineConfig,
  EngineTelemetry,
  GeoSpec,
  SafeStageRect,
  SampledForm,
  SamplerState,
} from "./types";
import { HeroVideoSampler } from "./video-sampler";

const POOL_SIZE = 3000;
const TAU = Math.PI * 2;

interface Particle {
  x: number;
  y: number;
  ph: number;
  ca: number;
  cm: number;
  cs: number;
  dp: number;
  ch: string;
}

declare global {
  interface Window {
    __zbsEngine?: EngineTelemetry;
  }
}

export class DotEngine {
  private cv: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private offCanvas: HTMLCanvasElement;
  private offCtx: CanvasRenderingContext2D;
  private glowCanvas: HTMLCanvasElement;
  private glowCtx: CanvasRenderingContext2D;

  private cfg: EngineConfig;
  private geo: Record<string, GeoSpec>;
  private forms: Record<string, SampledForm> | null = null;
  private bodyPts: BodyPoint[] = buildFallbackBodyPoints();
  private pool: Particle[];

  private logos = new ResearcherLogos();
  private sampler: HeroVideoSampler;

  private W = 0;
  private H = 0;
  private dpr = 1;
  private stage: SafeStageRect;

  private p = 0;
  private lastP = 0;
  private sv = 0;
  private T = 0;
  private lastFrameTime = 0;
  private raf = 0;
  private destroyed = false;
  private reducedMotion = false;
  private isHidden = false;

  // Performance governor
  private emaFrameMs = 16;
  private lastDrawAt = 0;
  private qualityTier: 0 | 1 | 2 = 0;

  // Interaction state
  private mouseX: number | null = null;
  private mouseY: number | null = null;
  private hoverActive = false;
  private hoverInAt = -9e5;
  private hoverOutAt = -9e5;
  private phraseHovered = false;
  private resZ = 0;
  private hdZ = 0;
  private hoveredBodySys = -1;
  private selectedBodySys = -1;
  private mode: "led" | "pool" = "pool";
  private lastScrambleTick = -1;
  private activePhaseIndex = 0;

  private onSamplerState?: (st: SamplerState) => void;

  constructor(opts: {
    canvas: HTMLCanvasElement;
    video: HTMLVideoElement | null;
    config: EngineConfig;
    reducedMotion: boolean;
    onSamplerState?: (st: SamplerState) => void;
  }) {
    this.cv = opts.canvas;
    const ctx = this.cv.getContext("2d");
    if (!ctx) throw new Error("2D canvas unavailable");
    this.ctx = ctx;

    this.offCanvas = document.createElement("canvas");
    this.offCtx = this.offCanvas.getContext("2d")!;
    this.glowCanvas = document.createElement("canvas");
    this.glowCtx = this.glowCanvas.getContext("2d")!;

    this.cfg = { ...opts.config };
    this.reducedMotion = opts.reducedMotion;
    this.onSamplerState = opts.onSamplerState;
    this.geo = buildAllGeo(this.cfg);
    this.stage = computeSafeStage(window.innerWidth || 1280, window.innerHeight || 800);
    this.pool = this.initPool();

    this.sampler = new HeroVideoSampler({
      reducedMotion: this.reducedMotion,
      onStateChange: (st) => this.onSamplerState?.(st),
      onPosterLoad: (img) => {
        this.bodyPts = sampleBodyFromImage(img);
        this.forms = null;
      },
    });

    this.resize();
    this.sampler.attach(opts.video, this.stage, this.cfg);
    this.bindEvents();
    this.lastFrameTime = performance.now();
    this.tick(this.lastFrameTime);
  }

  private initPool(): Particle[] {
    const cs = getCharsetString(this.cfg.charset);
    const out: Particle[] = [];
    for (let i = 0; i < POOL_SIZE; i++) {
      const a = Math.sin(i * 127.1) * 43758.5453;
      const b = Math.sin(i * 311.7) * 23421.631;
      const c = Math.sin(i * 74.7) * 18391.11;
      const ph = a - Math.floor(a);
      const r2 = b - Math.floor(b);
      const r3 = c - Math.floor(c);
      out.push({
        x: this.stage.cx + (ph - 0.5) * 160,
        y: this.stage.cy + (r2 - 0.5) * 160,
        ph,
        ca: ph * TAU,
        cm: 0.1 + r2 * 0.16,
        cs: 1.5 + r3 * 2,
        dp: r3,
        ch: cs[i % cs.length],
      });
    }
    return out;
  }

  private bindEvents() {
    window.addEventListener("resize", this.handleResize);
    window.addEventListener("pointermove", this.handlePointerMove, { passive: true });
    window.addEventListener("pointerleave", this.handlePointerLeave);
    document.addEventListener("visibilitychange", this.handleVisibility);
  }

  private handleResize = () => {
    this.resize();
  };

  private handlePointerMove = (e: PointerEvent) => {
    this.mouseX = e.clientX;
    this.mouseY = e.clientY;
    if (!this.hoverActive) {
      this.hoverActive = true;
      this.hoverInAt = this.T;
    }
  };

  private handlePointerLeave = () => {
    if (this.hoverActive) {
      this.hoverActive = false;
      this.hoverOutAt = this.T;
    }
    this.mouseX = null;
    this.mouseY = null;
  };

  private handleVisibility = () => {
    this.isHidden = document.hidden;
    this.sampler.syncScrollAndVisibility(this.p, this.isHidden, this.stage, this.cfg);
    if (!this.isHidden) {
      this.lastFrameTime = performance.now();
    }
  };

  private resize() {
    const w = Math.max(320, this.cv.clientWidth || window.innerWidth);
    const h = Math.max(320, this.cv.clientHeight || window.innerHeight);
    const isNarrow = w < 1024;
    const rawDpr = window.devicePixelRatio || 1;
    let dpr = Math.min(isNarrow ? 1.5 : 1.75, rawDpr);
    // Backing pixel cap
    if (w * dpr > 2560) dpr = 2560 / w;
    if (h * dpr > 1600) dpr = Math.min(dpr, 1600 / h);

    if (w !== this.W || h !== this.H || Math.abs(dpr - this.dpr) > 0.01) {
      this.W = w;
      this.H = h;
      this.dpr = dpr;
      this.stage = computeSafeStage(w, h);
      this.cv.width = Math.round(w * dpr);
      this.cv.height = Math.round(h * dpr);
      this.offCanvas.width = this.cv.width;
      this.offCanvas.height = this.cv.height;
      this.glowCanvas.width = Math.max(120, Math.round(this.cv.width * 0.25));
      this.glowCanvas.height = Math.max(120, Math.round(this.cv.height * 0.25));
      this.forms = null;
      this.sampler.sampleCurrentImmediate(this.stage, this.cfg);
    }
  }

  public setScrollProgress(nextP: number) {
    this.p = Math.max(0, Math.min(SCENES.length - 1, nextP));
  }

  public setBodySystemFocus(hoverIdx: number, selectedIdx: number) {
    this.hoveredBodySys = hoverIdx;
    this.selectedBodySys = selectedIdx;
  }

  public setPhraseHover(on: boolean) {
    this.phraseHovered = on;
  }

  public wakeVideo() {
    this.sampler.wakeFromGesture();
  }

  public updateConfig(next: EngineConfig) {
    const prev = this.cfg;
    this.cfg = { ...next };
    if (prev.charset !== next.charset) {
      const cs = getCharsetString(next.charset);
      for (let i = 0; i < this.pool.length; i++) {
        this.pool[i].ch = cs[(Math.random() * cs.length) | 0];
      }
      this.sampler.refreshCharset(next);
    }
    if (
      prev.rsp !== next.rsp ||
      prev.rw2 !== next.rw2 ||
      prev.nsz !== next.nsz ||
      prev.ndy !== next.ndy ||
      prev.sp !== next.sp ||
      prev.rdn !== next.rdn
    ) {
      this.geo = buildAllGeo(this.cfg);
      this.forms = null;
    }
    if (
      prev.vst !== next.vst ||
      prev.vco !== next.vco ||
      prev.vbr !== next.vbr ||
      prev.vth !== next.vth ||
      prev.vzo !== next.vzo
    ) {
      this.sampler.sampleCurrentImmediate(this.stage, this.cfg);
    }
  }

  private getForms(): Record<string, SampledForm> {
    if (this.forms) return this.forms;
    const f: Record<string, SampledForm> = {};
    const { size, ox, oy } = this.stage;
    for (const s of SCENES) {
      if (s.key === "elle") continue;
      if (s.key === "one-body") {
        f[s.key] = buildOneBodyForm(this.bodyPts, this.stage);
      } else if (s.key === "harness-team") {
        f[s.key] = buildHarnessTeamForm(this.bodyPts, this.stage);
      } else if (s.key === "harness-doctor") {
        const hdSize = Math.floor(size * 0.68);
        const hdOx = this.stage.cx - hdSize / 2;
        const hdOy = this.stage.cy - hdSize / 2;
        f[s.key] = sampleIcon(this.geo[s.key], hdSize, hdOx, hdOy, this.cfg);
      } else {
        f[s.key] = sampleIcon(this.geo[s.key], size, ox, oy, this.cfg);
      }
    }
    this.forms = f;
    return f;
  }

  private tick = (now: number) => {
    if (this.destroyed) return;
    this.raf = requestAnimationFrame(this.tick);

    if (this.isHidden) return;

    const rawDt = now - this.lastFrameTime;
    if (this.qualityTier === 2 && now - this.lastDrawAt < 32) {
      return; // 30fps cap under heavy load
    }
    this.lastFrameTime = now;
    this.lastDrawAt = now;

    const dt = Math.min(0.05, Math.max(0.001, rawDt / 1000));
    this.emaFrameMs = this.emaFrameMs * 0.9 + rawDt * 0.1;
    if (this.emaFrameMs > 34) this.qualityTier = 2;
    else if (this.emaFrameMs > 22) this.qualityTier = 1;
    else this.qualityTier = 0;

    if (!this.reducedMotion) {
      this.T += dt * this.cfg.spd;
    }

    this.sampler.syncScrollAndVisibility(this.p, this.isHidden, this.stage, this.cfg);
    this.sampler.step(now, this.p, this.isHidden, this.stage, this.cfg);

    this.renderFrame(now, dt);
  };

  private renderFrame(now: number, dt: number) {
    const dp = Math.abs(this.p - this.lastP);
    this.lastP = this.p;
    const rawV = dp / Math.max(0.004, dt);
    this.sv += (Math.min(18, rawV) - this.sv) * 0.18;

    const si = Math.min(SCENES.length - 2, Math.floor(this.p));
    const t = this.p - si;
    const kA = SCENES[si].key;
    const kB = SCENES[si + 1].key;

    const transFrac = Math.max(0.15, Math.min(0.95, this.cfg.trans / 1000));
    const t0 = (1 - transFrac) / 2;
    const u = t <= t0 ? 0 : t >= 1 - t0 ? 1 : (t - t0) / transFrac;
    const e = this.reducedMotion ? (t < 0.5 ? 0 : 1) : u * u * (3 - 2 * u);

    const forms = this.getForms();
    const fallbackEye = forms["eye"];
    const FA = kA === "elle" ? this.sampler.form || fallbackEye : forms[kA];
    const FB = kB === "elle" ? this.sampler.form || fallbackEye : forms[kB];

    // Researcher logo readiness (always active cleanly on researcher scene or when settled)
    const resActive =
      (kA === "researcher" && e < 0.55) || (kB === "researcher" && e > 0.62);
    const resTarget = resActive ? 1 : 0;
    this.resZ += (resTarget - this.resZ) * Math.min(1, dt * 6);
    if (!resActive && this.resZ < 0.003) this.resZ = 0;
    if (resActive || this.resZ > 0.003) {
      this.logos.prep(
        this.stage,
        this.cfg,
        resActive,
        this.phraseHovered && kA === "researcher" ? 1 : this.resZ,
        this.mouseX,
        this.mouseY,
      );
    }

    // Harness Doctor cycle state on harness-doctor scene
    const hdActive =
      (kA === "harness-doctor" && e < 0.55) ||
      (kB === "harness-doctor" && e > 0.62);
    const hdTarget = hdActive ? 1 : 0;
    this.hdZ += (hdTarget - this.hdZ) * Math.min(1, dt * 6);
    if (!hdActive && this.hdZ < 0.003) this.hdZ = 0;

    // Scramble tick
    const ti = Math.floor((now / Math.max(25, this.cfg.tick)) | 0);
    if (ti !== this.lastScrambleTick && !this.reducedMotion) {
      this.lastScrambleTick = ti;
      const cs = getCharsetString(this.cfg.charset);
      for (let i = 0; i < this.pool.length; i++) {
        if (Math.random() < this.cfg.chaos) {
          this.pool[i].ch = cs[(Math.random() * cs.length) | 0];
        }
      }
      if (this.sampler.grid) {
        const gchars = this.sampler.grid.chars;
        for (let i = 0; i < gchars.length; i++) {
          if (Math.random() < this.cfg.chaos * 0.5) {
            gchars[i] = cs[(Math.random() * cs.length) | 0];
          }
        }
      }
    }

    // Cursor hover mix (disabled in reduced motion)
    let mix = 0;
    if (!this.reducedMotion && this.mouseX != null && this.mouseY != null) {
      if (this.hoverActive) {
        mix = Math.min(1, (this.T - this.hoverInAt) / 0.16);
      } else {
        mix = Math.max(0, 1 - (this.T - this.hoverOutAt) / 0.65);
      }
    }

    const o = this.offCtx;
    o.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    o.clearRect(0, 0, this.W, this.H);
    o.fillStyle = "#f5f5f5";

    const spr = this.reducedMotion ? 1 : 1 - Math.exp(-dt * 12);
    const m = this.reducedMotion ? 0 : this.cfg.mv;
    const bell = e <= 0 || e >= 1 ? 0 : Math.sin(Math.PI * e);
    const velF = 1 + Math.min(0.65, this.sv * 0.06);

    const mx0 = this.mouseX ?? -9999;
    const my0 = this.mouseY ?? -9999;
    const R = this.cfg.zr;
    const F = Math.max(1, R * this.cfg.zs);
    const fpx = Math.max(7, Math.round(this.cfg.sp * this.cfg.chS));
    o.font = `${fpx}px 'Fragment Mono', ui-monospace, monospace`;
    o.textAlign = "center";
    o.textBaseline = "middle";

    const ledMode =
      kA === "elle" &&
      t < 0.12 &&
      !this.reducedMotion &&
      this.sampler.form != null &&
      this.sampler.grid != null;

    let activeDots = 0;

    if (ledMode && this.sampler.grid) {
      this.mode = "led";
      const dm = this.sampler.grid;
      const gs = dm.gs;
      const cols = dm.cols;
      const vth = this.cfg.vth;
      const stp = Math.max(1, Math.round((fpx * 1.1) / gs));
      const lums = dm.lums;

      for (let idx = 0; idx < lums.length; idx++) {
        const ls = lums[idx];
        if (ls <= vth) continue;
        activeDots++;
        const cx0 = dm.ox + (idx % cols) * gs + gs / 2;
        const cy0 = dm.oy + ((idx / cols) | 0) * gs + gs / 2;
        const hpv = Math.sin(idx * 127.1) * 43758.5453;
        const hp = hpv - Math.floor(hpv);
        const ph = hp * TAU;
        const w1 = Math.sin(this.T * 2.1 + ph * 3);
        const w2 = Math.sin(this.T * 1.5 + ph * 5 + 2);
        const w3 = Math.sin(this.T * 3.2 + ph * 7);
        const q = Math.min(1, (ls - vth) / Math.max(0.08, 0.85 - vth));
        let al = (0.16 + 0.84 * q) * (1 - m * 0.18 * (0.5 + 0.5 * w2));
        let x = cx0 + (this.cfg.jt ? this.cfg.jt * Math.sin(this.T * 2.7 + ph * 9) : 0);
        let y = cy0 + (this.cfg.jt ? this.cfg.jt * Math.cos(this.T * 2.3 + ph * 8) : 0);

        if (mix > 0 && this.cfg.rp > 0) {
          const dxr = x - mx0;
          const dyr = y - my0;
          const dr = Math.hypot(dxr, dyr) || 1;
          if (dr < R) {
            const f2 = (1 - dr / R) * this.cfg.rp * mix;
            x += (dxr / dr) * f2;
            y += (dyr / dr) * f2;
          }
        }

        let z = 0;
        if (mix > 0) {
          const dist = Math.hypot(x - mx0, y - my0);
          z = 1 - (dist - (R - F)) / F;
          z = z < 0 ? 0 : z > 1 ? 1 : z;
          z = z * z * (3 - 2 * z);
          al = al * (1 - this.cfg.zd * mix * (1 - z)) * (1 + this.cfg.zb * 1.3 * z * mix);
        }

        const pd = Math.max(0, Math.min(1, mix * 1.5 - hp * 0.25)) * z;
        if (pd < 1) {
          const r =
            this.cfg.sz *
            (0.55 + q * 0.65) *
            this.cfg.vsz *
            (1 + m * 0.15 * w1) *
            (1 - pd * 0.7);
          const rf = Math.max(
            0,
            Math.min(
              1,
              this.cfg.rd + (this.cfg.rd >= 0.5 ? -0.38 : 0.38) * m * (0.5 + 0.5 * w3),
            ),
          );
          o.globalAlpha = Math.max(0.03, Math.min(1, al * (1 - pd)));
          o.beginPath();
          if (o.roundRect) o.roundRect(x - r, y - r, r * 2, r * 2, r * rf);
          else o.rect(x - r, y - r, r * 2, r * 2);
          o.fill();
        }
        if (
          pd > 0.02 &&
          (idx % cols) % stp === 0 &&
          (((idx / cols) | 0) % stp) === 0
        ) {
          o.globalAlpha = Math.max(
            0.06,
            Math.min(
              1,
              (0.3 + 0.7 * q) *
                pd *
                (0.82 + 0.18 * Math.sin(this.T * 6 + ph * 13)) *
                (0.9 + this.cfg.zb * 0.4),
            ),
          );
          o.fillText(dm.chars[idx] || "#", cx0, cy0);
        }
      }
    } else {
      const MA = FA.t.length;
      const MB = FB.t.length;
      if (this.mode !== "pool") {
        this.mode = "pool";
        for (let i = 0; i < POOL_SIZE; i++) {
          const ia = i < MA ? i : i % MA;
          const pt = FA.t[ia];
          if (pt) {
            this.pool[i].x = pt.x;
            this.pool[i].y = pt.y;
          }
        }
      }

      const animId = e < 0.04 ? kA : e > 0.96 ? kB : "";
      const isZoomPhase = kA === "one-body" && kB === "harness-team"; // One Body -> Harness Team pure zoom-out (no scatter)
      const bodyFocus =
        this.selectedBodySys >= 0 ? this.selectedBodySys : this.hoveredBodySys;
      const A = { dx: 0, dy: 0, da: 0, ds: 1 };
      const occ = new Set<number>();
      const csz = fpx * 0.85;
      const resForm = forms["researcher"];

      for (let i = 0; i < POOL_SIZE; i++) {
        const pp = this.pool[i];
        const ia = i < MA ? i : i % MA;
        const ib = i < MB ? i : i % MB;
        const TA2 = FA.t[ia] || FA.t[0];
        const TB2 = FB.t[ib] || FB.t[0];
        if (!TA2 || !TB2) continue;

        const vA = i < MA ? 1 : 0;
        const vB = i < MB ? 1 : 0;

        // Subtle stagger during 07->08 body zoom so colleagues peel off cleanly
        const localE = isZoomPhase
          ? Math.max(
              0,
              Math.min(1, (e - ((i % 5) === 2 ? 0 : 0.08) - pp.ph * 0.14) / 0.78),
            )
          : e;
        const smoothLocalE = localE * localE * (3 - 2 * localE);

        let tx = TA2.x + (TB2.x - TA2.x) * smoothLocalE;
        let ty = TA2.y + (TB2.y - TA2.y) * smoothLocalE;
        const meta = smoothLocalE < 0.5 ? TA2 : TB2;
        const vis = vA + (vB - vA) * smoothLocalE;
        if (vis <= 0.02) {
          pp.x += (tx - pp.x) * spr;
          pp.y += (ty - pp.y) * spr;
          continue;
        }
        activeDots++;

        // Cloud scatter on all transitions EXCEPT 07 -> 08 pure camera zoom
        const bellAmp = !isZoomPhase ? bell * velF * this.cfg.sct : 0;
        if (bellAmp > 0.01) {
          const wob = Math.sin(this.T * pp.cs + pp.ca);
          const amp = pp.cm * this.stage.stageH * bellAmp;
          tx += Math.cos(pp.ca + wob) * amp;
          ty += Math.sin(pp.ca * 1.7 + wob) * amp * 0.8;
        }

        tx += Math.sin(this.T * 0.22 + pp.ph * 37.7) * 1.4 * m;
        ty += Math.cos(this.T * 0.19 + pp.ph * 29.3) * 1.4 * m;

        if (mix > 0 && this.cfg.rp > 0) {
          const dxr = tx - mx0;
          const dyr = ty - my0;
          const dr = Math.hypot(dxr, dyr) || 1;
          if (dr < R) {
            const f2 = (1 - dr / R) * this.cfg.rp * mix;
            tx += (dxr / dr) * f2;
            ty += (dyr / dr) * f2;
          }
        }

        // Researcher SVG logo morphing
        if (meta.g === "shp" && resActive) {
          const hv = this.logos.hvArr[meta.gi | 0] || 0;
          if (hv > 0.01) {
            const L = this.logos.getLogoPath(meta.gi | 0, resForm);
            if (L) {
              const li = Math.min(
                L.P.length - 1,
                Math.round(((meta.si2 || 0) * L.P.length) / Math.max(1, L.cnt)),
              );
              const cc = this.logos.centers[meta.gi | 0];
              const lx = cc.x + L.P[li][0] * L.k;
              const ly = cc.y + L.P[li][1] * L.k;
              tx += (lx - tx) * hv;
              ty += (ly - ty) * hv;
            }
          }
        }

        if (animId && meta.g) {
          A.dx = 0;
          A.dy = 0;
          A.da = 0;
          A.ds = 1;
          meta.tx = tx;
          meta.ty = ty;
          animatePoint(
            animId,
            meta,
            this.T,
            m,
            this.stage,
            this.mouseX,
            this.mouseY,
            A,
          );
          tx += A.dx;
          ty += A.dy;
        } else {
          A.da = 0;
          A.ds = 1;
        }

        pp.x += (tx - pp.x) * spr;
        pp.y += (ty - pp.y) * spr;

        const ph = pp.ph * TAU;
        const w1 = Math.sin(this.T * 2.1 + ph * 3);
        const w2 = Math.sin(this.T * 1.5 + ph * 5 + 2);
        const w3 = Math.sin(this.T * 3.2 + ph * 7);

        let al = (meta.a || 1) * vis * (1 - m * 0.22 * (0.5 + 0.5 * w2)) + A.da;
        let bodyScaleBoost = 1;
        let isBodyAccent = false;
        if (
          bodyFocus >= 0 &&
          typeof meta.g === "string" &&
          (meta.g.startsWith("body_") || meta.g.startsWith("team_"))
        ) {
          if (meta.gi === bodyFocus) {
            al = Math.min(1, al * 1.25);
            bodyScaleBoost = 1.32;
            isBodyAccent = true;
          } else {
            al *= 0.22;
          }
        }

        const x =
          pp.x +
          (this.cfg.jt && !this.reducedMotion
            ? this.cfg.jt * Math.sin(this.T * 2.7 + ph * 9)
            : 0);
        const y =
          pp.y +
          (this.cfg.jt && !this.reducedMotion
            ? this.cfg.jt * Math.cos(this.T * 2.3 + ph * 8)
            : 0);

        let z = 0;
        if (mix > 0) {
          const dist = Math.hypot(x - mx0, y - my0);
          z = 1 - (dist - (R - F)) / F;
          z = z < 0 ? 0 : z > 1 ? 1 : z;
          z = z * z * (3 - 2 * z);
          al = al * (1 - this.cfg.zd * mix * (1 - z)) * (1 + this.cfg.zb * 1.3 * z * mix);
        }

        const pd = Math.max(0, Math.min(1, mix * 1.5 - pp.ph * 0.25)) * z;
        if (pd < 1) {
          const baseSz = meta.big
            ? Math.max(meta.r, this.cfg.sz * 1.5)
            : this.cfg.sz * (meta.s || 1);
          const r =
            baseSz *
            bodyScaleBoost *
            (0.85 + 0.3 * (pp.dp || 0.5)) *
            (1 + m * 0.18 * w1) *
            A.ds *
            (1 - pd * 0.7);
          const rf = meta.big
            ? 1
            : Math.max(
                0,
                Math.min(
                  1,
                  this.cfg.rd + (this.cfg.rd >= 0.5 ? -0.38 : 0.38) * m * (0.5 + 0.5 * w3),
                ),
              );
          o.fillStyle = isBodyAccent ? "#8beef7" : "#f5f5f5";
          o.globalAlpha = Math.max(0.03, Math.min(1, al * (1 - pd)));
          o.beginPath();
          if (o.roundRect) o.roundRect(x - r, y - r, r * 2, r * 2, r * rf);
          else o.rect(x - r, y - r, r * 2, r * 2);
          o.fill();
        }
        if (pd > 0.02) {
          const key = (Math.floor(x / csz) + 512) * 4096 + Math.floor(y / csz) + 512;
          if (!occ.has(key)) {
            occ.add(key);
            o.fillStyle = "#f5f5f5";
            o.globalAlpha = Math.max(
              0.06,
              Math.min(
                1,
                (meta.a || 1) *
                  pd *
                  (0.78 + 0.22 * Math.sin(this.T * 6 + ph * 13)) *
                  (0.9 + this.cfg.zb * 0.5),
              ),
            );
            o.fillText(pp.ch, x, y);
          }
        }
      }
    }

    o.globalAlpha = 1;

    // Composite onto main canvas with fast 1/4-res glow (zero ctx.filter="blur" stall)
    const mm = this.ctx;
    mm.setTransform(1, 0, 0, 1, 0, 0);
    mm.globalCompositeOperation = "source-over";
    mm.globalAlpha = 1;
    mm.fillStyle = "#050505";
    mm.fillRect(0, 0, this.cv.width, this.cv.height);
    mm.drawImage(this.offCanvas, 0, 0);

    if (this.cfg.gl > 0 && this.qualityTier === 0 && !this.reducedMotion) {
      const gCtx = this.glowCtx;
      gCtx.clearRect(0, 0, this.glowCanvas.width, this.glowCanvas.height);
      gCtx.drawImage(
        this.offCanvas,
        0,
        0,
        this.glowCanvas.width,
        this.glowCanvas.height,
      );
      mm.globalCompositeOperation = "lighter";
      mm.globalAlpha = Math.min(0.45, this.cfg.gl * 0.075) * (1 - 0.4 * mix);
      mm.imageSmoothingEnabled = true;
      mm.drawImage(this.glowCanvas, 0, 0, this.cv.width, this.cv.height);
      mm.globalCompositeOperation = "source-over";
      mm.globalAlpha = 1;
    }

    // Scene 04 Researcher SVG logos overlay
    if (resActive || this.resZ > 0.02) {
      this.logos.drawOverlay(
        mm,
        this.dpr,
        this.stage,
        this.cfg,
        forms["researcher"],
        this.resZ,
      );
    }

    // Scene 05 Harness Doctor nodes & bottom phase track
    if (hdActive || this.hdZ > 0.02) {
      this.activePhaseIndex = drawHarnessDoctorOverlay(
        mm,
        this.dpr,
        this.stage,
        this.T,
        this.hdZ,
        this.cfg,
        this.mouseX,
        this.mouseY,
        this.reducedMotion,
      );
    }

    // One Body -> Harness Team shared flow arcs
    if (kA === "one-body" && kB === "harness-team" && e > 0.25) {
      const flowVis = Math.min(1, (e - 0.25) / 0.65);
      drawTeamFlows(mm, this.dpr, this.stage, this.T, flowVis, this.reducedMotion);
    } else if (kA === "harness-team") {
      drawTeamFlows(mm, this.dpr, this.stage, this.T, 1, this.reducedMotion);
    }

    if (typeof window !== "undefined") {
      window.__zbsEngine = {
        state: this.sampler.state,
        videoSamples: this.sampler.videoSamples,
        activeDots,
        fps: Math.round(1000 / Math.max(8, this.emaFrameMs)),
        dpr: this.dpr,
        p: this.p,
        reducedMotion: this.reducedMotion,
        phaseIndex: this.activePhaseIndex,
      };
    }
  }

  public destroy() {
    this.destroyed = true;
    if (this.raf) cancelAnimationFrame(this.raf);
    window.removeEventListener("resize", this.handleResize);
    window.removeEventListener("pointermove", this.handlePointerMove);
    window.removeEventListener("pointerleave", this.handlePointerLeave);
    document.removeEventListener("visibilitychange", this.handleVisibility);
    this.sampler.dispose();
  }
}
