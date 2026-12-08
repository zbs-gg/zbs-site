import { getCharsetString } from "./config";
import type {
  EngineConfig,
  SafeStageRect,
  SampledForm,
  SampledPoint,
  SamplerState,
} from "./types";

export interface VideoGridInfo {
  cols: number;
  rows: number;
  gs: number;
  ox: number;
  oy: number;
  chars: string[];
  lums: Float32Array;
}

export class HeroVideoSampler {
  public state: SamplerState = "BOOT_POSTER";
  public videoSamples = 0;
  public form: SampledForm | null = null;
  public grid: VideoGridInfo | null = null;

  private video: HTMLVideoElement | null = null;
  private posterImg: HTMLImageElement | null = null;
  private posterReady = false;
  private offscreen: HTMLCanvasElement | null = null;
  private offscreenCtx: CanvasRenderingContext2D | null = null;

  private lastVideoTime = -1;
  private waitStartedAt = 0;
  private stallStartedAt = 0;
  private firstGridFrame = true;
  private rvfcId: number | null = null;
  private pendingFrameFlag = false;
  private reducedMotion = false;
  private disposed = false;

  private onStateChange?: (st: SamplerState) => void;
  private onPosterLoad?: (img: HTMLImageElement) => void;

  constructor(opts: {
    reducedMotion: boolean;
    onStateChange?: (st: SamplerState) => void;
    onPosterLoad?: (img: HTMLImageElement) => void;
  }) {
    this.reducedMotion = opts.reducedMotion;
    this.onStateChange = opts.onStateChange;
    this.onPosterLoad = opts.onPosterLoad;
    this.state = opts.reducedMotion ? "REDUCED_STATIC" : "BOOT_POSTER";
  }

  private setState(next: SamplerState) {
    if (this.disposed) return;
    if (this.state !== next) {
      this.state = next;
      this.onStateChange?.(next);
    }
  }

  public attach(
    video: HTMLVideoElement | null,
    stage: SafeStageRect,
    cfg: EngineConfig,
  ) {
    this.video = video;
    this.waitStartedAt = performance.now();

    if (typeof window === "undefined") return;

    // 1. Load poster immediately for instant boot frame (0ms delay)
    if (!this.posterImg) {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (this.disposed) return;
        this.posterImg = img;
        this.posterReady = true;
        this.onPosterLoad?.(img);
        if (!this.form) {
          this.sampleSource(img, img.naturalWidth, img.naturalHeight, stage, cfg, true);
        }
      };
      img.src = "/media/elle-hero-poster.webp";
    }

    if (this.reducedMotion) {
      this.setState("REDUCED_STATIC");
      return;
    }

    if (!video) {
      this.setState("FALLBACK_POSTER");
      return;
    }

    // Enforce imperative properties before play() (prevents React hydration quirk)
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.loop = true;

    this.setState("MICRO_WAIT_VIDEO");
    this.scheduleRVFC();
    this.tryPlay(video);
  }

  private scheduleRVFC() {
    const v = this.video as HTMLVideoElement & {
      requestVideoFrameCallback?: (cb: () => void) => number;
    };
    if (!v || typeof v.requestVideoFrameCallback !== "function" || this.disposed) {
      return;
    }
    this.rvfcId = v.requestVideoFrameCallback(() => {
      if (this.disposed) return;
      this.pendingFrameFlag = true;
      this.scheduleRVFC();
    });
  }

  private tryPlay(video: HTMLVideoElement) {
    try {
      const p = video.play();
      if (p && typeof p.then === "function") {
        p.catch((err: unknown) => {
          if (this.disposed) return;
          const name = (err as { name?: string })?.name;
          if (name === "NotAllowedError") {
            this.setState("AUTOPLAY_BLOCKED");
          } else {
            this.setState("MACRO_WAIT_BUFFER");
          }
        });
      }
    } catch {
      this.setState("AUTOPLAY_BLOCKED");
    }
  }

  public wakeFromGesture() {
    if (this.disposed || !this.video) return;
    if (this.reducedMotion) {
      this.reducedMotion = false;
    }
    this.video.muted = true;
    this.video.defaultMuted = true;
    this.video.playsInline = true;
    this.waitStartedAt = performance.now();
    this.setState("MICRO_WAIT_VIDEO");
    this.tryPlay(this.video);
  }

  public syncScrollAndVisibility(
    p: number,
    isHidden: boolean,
    stage: SafeStageRect,
    cfg: EngineConfig,
  ) {
    if (this.disposed) return;
    if (this.reducedMotion) {
      if (!this.form && this.posterReady && this.posterImg) {
        this.sampleSource(
          this.posterImg,
          this.posterImg.naturalWidth,
          this.posterImg.naturalHeight,
          stage,
          cfg,
          true,
        );
      }
      return;
    }

    const v = this.video;
    if (isHidden) {
      if (v && !v.paused) v.pause();
      if (this.state !== "AUTOPLAY_BLOCKED" && this.state !== "FALLBACK_POSTER") {
        this.setState("PAUSED_HIDDEN");
      }
      return;
    }

    if (p >= 1.2) {
      if (v && !v.paused) v.pause();
      if (
        this.state === "LIVE_SAMPLING" ||
        this.state === "MICRO_WAIT_VIDEO" ||
        this.state === "MACRO_WAIT_BUFFER" ||
        this.state === "PAUSED_HIDDEN"
      ) {
        this.setState("PAUSED_SCROLL");
      }
      return;
    }

    // Active hero window (p < 1.2) & visible tab
    if (this.state === "PAUSED_HIDDEN" || this.state === "PAUSED_SCROLL") {
      this.waitStartedAt = performance.now();
      this.setState("MICRO_WAIT_VIDEO");
      if (v && v.paused) this.tryPlay(v);
    }
  }

  public step(now: number, p: number, isHidden: boolean, stage: SafeStageRect, cfg: EngineConfig) {
    if (this.disposed) return;

    if (this.reducedMotion || isHidden || p >= 1.2) {
      if (!this.form && this.posterReady && this.posterImg) {
        this.sampleSource(
          this.posterImg,
          this.posterImg.naturalWidth,
          this.posterImg.naturalHeight,
          stage,
          cfg,
          true,
        );
      }
      return;
    }

    const v = this.video;
    if (!v || v.error) {
      if (this.posterReady && this.posterImg && !this.form) {
        this.sampleSource(
          this.posterImg,
          this.posterImg.naturalWidth,
          this.posterImg.naturalHeight,
          stage,
          cfg,
          true,
        );
      }
      this.setState("FALLBACK_POSTER");
      return;
    }

    // Guarantee initial frame even while buffering or if autoplay is blocked
    if (!this.form && this.posterReady && this.posterImg) {
      this.sampleSource(
        this.posterImg,
        this.posterImg.naturalWidth,
        this.posterImg.naturalHeight,
        stage,
        cfg,
        true,
      );
    }

    const hasVideoFrame = v.readyState >= 2 && v.videoWidth > 0 && v.videoHeight > 0;
    const frameMoved =
      this.pendingFrameFlag ||
      (hasVideoFrame && Math.abs(v.currentTime - this.lastVideoTime) > 0.001);

    if (hasVideoFrame && frameMoved) {
      this.pendingFrameFlag = false;
      const ok = this.sampleSource(v, v.videoWidth, v.videoHeight, stage, cfg, false);
      if (ok) {
        this.lastVideoTime = v.currentTime;
        this.videoSamples++;
        this.stallStartedAt = 0;
        this.setState("LIVE_SAMPLING");
        return;
      }
    }

    // If readyState >= 2 and paused at 0 after 1500ms -> likely autoplay blocked
    if (
      this.state === "MICRO_WAIT_VIDEO" ||
      this.state === "MACRO_WAIT_BUFFER"
    ) {
      const elapsed = now - this.waitStartedAt;
      if (v.paused && elapsed > 1500 && v.currentTime === 0) {
        if (hasVideoFrame && !this.form) {
          this.sampleSource(v, v.videoWidth, v.videoHeight, stage, cfg, true);
        }
        this.setState("AUTOPLAY_BLOCKED");
        return;
      }
      if (elapsed > 2000 && v.readyState < 2) {
        this.setState("MACRO_WAIT_BUFFER");
      }
      if (elapsed > 6000 && this.videoSamples === 0) {
        this.setState("FALLBACK_POSTER");
      }
    } else if (this.state === "LIVE_SAMPLING") {
      if (!v.paused) {
        if (!this.stallStartedAt) this.stallStartedAt = now;
        else if (now - this.stallStartedAt > 1800) {
          this.setState("STALL_RECOVERY");
          this.tryPlay(v);
        }
      }
    } else if (this.state === "STALL_RECOVERY") {
      if (this.stallStartedAt && now - this.stallStartedAt > 4500) {
        this.setState("FALLBACK_POSTER");
      }
    }
  }

  public sampleCurrentImmediate(stage: SafeStageRect, cfg: EngineConfig) {
    if (this.disposed) return;
    const v = this.video;
    if (v && v.readyState >= 2 && v.videoWidth > 0) {
      this.sampleSource(v, v.videoWidth, v.videoHeight, stage, cfg, true);
    } else if (this.posterImg && this.posterReady) {
      this.sampleSource(
        this.posterImg,
        this.posterImg.naturalWidth,
        this.posterImg.naturalHeight,
        stage,
        cfg,
        true,
      );
    }
  }

  private sampleSource(
    src: CanvasImageSource,
    sw: number,
    sh: number,
    stage: SafeStageRect,
    cfg: EngineConfig,
    once: boolean,
  ): boolean {
    if (!sw || !sh || typeof document === "undefined") return false;

    const gs = Math.max(5, Math.round(cfg.vst));
    // Sample inside safe stage bounds so hero portrait respects Z_TOP & Z_BOT
    const boxW = stage.isNarrow
      ? stage.stageW
      : Math.min(stage.w - 140, Math.round(stage.stageH * 1.18));
    const boxH = stage.stageH;
    const ox = Math.round(stage.cx - boxW / 2);
    const oy = Math.round(stage.top);

    const cols = Math.max(8, Math.floor(boxW / gs));
    const rows = Math.max(8, Math.floor(boxH / gs));

    if (!this.offscreen) this.offscreen = document.createElement("canvas");
    if (this.offscreen.width !== cols || this.offscreen.height !== rows) {
      this.offscreen.width = cols;
      this.offscreen.height = rows;
    }
    if (!this.offscreenCtx) {
      this.offscreenCtx = this.offscreen.getContext("2d", {
        willReadFrequently: true,
      });
    }
    const ocx = this.offscreenCtx;
    if (!ocx) return false;

    const scale = Math.max(boxW / sw, boxH / sh) * Math.max(0.4, cfg.vzo || 1);
    const cropW = boxW / scale;
    const cropH = boxH / scale;
    const cropX = Math.max(0, (sw - cropW) * 0.5);
    const cropY = Math.max(0, (sh - cropH) * 0.42);

    try {
      ocx.clearRect(0, 0, cols, rows);
      ocx.drawImage(src, cropX, cropY, cropW, cropH, 0, 0, cols, rows);
    } catch {
      return false;
    }

    let data: Uint8ClampedArray;
    try {
      data = ocx.getImageData(0, 0, cols, rows).data;
    } catch {
      return false;
    }

    if (!this.grid || this.grid.cols !== cols || this.grid.rows !== rows) {
      const len = cols * rows;
      const chars = new Array<string>(len);
      const cs = getCharsetString(cfg.charset);
      for (let i = 0; i < len; i++) {
        chars[i] = cs[(Math.random() * cs.length) | 0];
      }
      this.grid = {
        cols,
        rows,
        gs,
        ox,
        oy,
        chars,
        lums: new Float32Array(len),
      };
      this.firstGridFrame = true;
    } else {
      this.grid.gs = gs;
      this.grid.ox = ox;
      this.grid.oy = oy;
    }

    const sm = once || this.firstGridFrame ? 0 : Math.min(0.92, Math.max(0, cfg.vsm));
    this.firstGridFrame = false;

    const pts: SampledPoint[] = [];
    const lums = this.grid.lums;

    for (let y = 0; y < rows; y++) {
      const ny = (y + 0.5) / rows;
      // Soft top/bottom/side vignette feather so dots stay organically inside Z_STAGE
      const edgeY = Math.min(1, Math.min(ny / 0.1, (1 - ny) / 0.12));
      for (let x = 0; x < cols; x++) {
        const nx = (x + 0.5) / cols;
        const edgeX = Math.min(1, Math.min(nx / 0.08, (1 - nx) / 0.08));
        const idx = y * cols + x;
        let l =
          (0.299 * data[idx * 4] +
            0.587 * data[idx * 4 + 1] +
            0.114 * data[idx * 4 + 2]) /
          255;
        l = (l - 0.5) * cfg.vco + 0.5;
        l = l * cfg.vbr * Math.min(edgeX, edgeY);
        l = l < 0 ? 0 : l > 1 ? 1 : l;
        const ls = (lums[idx] = lums[idx] * sm + l * (1 - sm));

        if (ls > cfg.vth) {
          const q = Math.min(1, (ls - cfg.vth) / Math.max(0.08, 0.85 - cfg.vth));
          pts.push({
            x: ox + x * gs + gs / 2,
            y: oy + y * gs + gs / 2,
            a: 0.16 + 0.84 * q,
            s: (0.55 + q * 0.65) * cfg.vsz,
            big: 0,
            r: 0,
            g: 0,
            gi: 0,
            u: 0,
          });
        }
      }
    }

    if (pts.length < 40) return false;

    if (pts.length > 3000) {
      const k = pts.length / 3000;
      const trimmed: SampledPoint[] = [];
      for (let i = 0; i < 3000; i++) {
        trimmed.push(pts[Math.floor(i * k)]);
      }
      this.form = { id: "elle", t: trimmed };
    } else {
      this.form = { id: "elle", t: pts };
    }
    return true;
  }

  public refreshCharset(cfg: EngineConfig) {
    if (!this.grid) return;
    const cs = getCharsetString(cfg.charset);
    for (let i = 0; i < this.grid.chars.length; i++) {
      this.grid.chars[i] = cs[(Math.random() * cs.length) | 0];
    }
  }

  public dispose() {
    this.disposed = true;
    const v = this.video as (HTMLVideoElement & {
      cancelVideoFrameCallback?: (id: number) => void;
    }) | null;
    if (v && this.rvfcId != null && typeof v.cancelVideoFrameCallback === "function") {
      v.cancelVideoFrameCallback(this.rvfcId);
    }
    if (this.video) {
      this.video.pause();
      this.video.removeAttribute("src");
      this.video.load();
    }
    this.setState("DISPOSED");
  }
}
