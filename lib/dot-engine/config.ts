import type { EngineConfig } from "./types";

export const DEFAULT_ENGINE_CONFIG: EngineConfig = {
  sp: 7,
  sz: 1.3,
  rd: 1,
  mv: 0.5,
  spd: 1,
  gl: 4,
  jt: 0.2,
  tick: 70,
  chS: 1.6,
  chaos: 0.35,
  scrDur: 800,
  lsz: 1.35,
  lsp: 1.24,
  ldn: 1.2,
  lnr: 1.0,
  rsz: 1,
  rdy: 0,
  rsp: 1.12,
  rw2: 1.12,
  nsz: 1,
  ndy: 0,
  rdn: 1.6,
  trans: 420,
  sct: 1.6,
  zr: 110,
  zs: 0.55,
  zb: 0.55,
  zd: 0.45,
  vst: 9,
  vco: 1.35,
  vbr: 1.15,
  vth: 0.1,
  vsm: 0.6,
  vsz: 0.9,
  vzo: 1,
  rp: 10,
  vax: 0.53,
  vay: 0.4,
  charset: "ascii",
};

const STORAGE_KEY = "zbs_cfg";

export function loadEngineConfig(): EngineConfig {
  const base = { ...DEFAULT_ENGINE_CONFIG };
  if (typeof window === "undefined") return base;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object") return base;
    for (const k of Object.keys(base) as Array<keyof EngineConfig>) {
      const val = parsed[k];
      if (k === "charset") {
        if (
          val === "ascii" ||
          val === "katakana" ||
          val === "blocks" ||
          val === "braille"
        ) {
          base.charset = val;
        }
      } else if (typeof val === "number" && Number.isFinite(val)) {
        (base[k] as number) = val;
      }
    }
  } catch {
    // ignore corrupt config
  }
  return base;
}

export function saveEngineConfig(cfg: EngineConfig): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
  } catch {
    // ignore quota/private mode
  }
}

export function getCharsetString(mode: EngineConfig["charset"]): string {
  switch (mode) {
    case "katakana":
      return "ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉ";
    case "blocks":
      return "░▒▓█▚▞▙▟▀▄";
    case "braille":
      return "⠁⠃⠇⠧⠿⡷⣿⠮⠕⠪";
    default:
      return ".:-=+*#%@&$01";
  }
}

export interface SliderSpec {
  key: Exclude<keyof EngineConfig, "charset">;
  label: string;
  min: number;
  max: number;
  step: number;
}

export const DEV_SLIDER_GROUPS: Array<{ title: string; items: SliderSpec[] }> = [
  {
    title: "VIDEO · ELLE",
    items: [
      { key: "vst", label: "grid step", min: 5, max: 20, step: 1 },
      { key: "vco", label: "contrast", min: 0.6, max: 2.2, step: 0.05 },
      { key: "vbr", label: "brightness", min: 0.6, max: 1.8, step: 0.05 },
      { key: "vth", label: "threshold", min: 0.02, max: 0.4, step: 0.01 },
      { key: "vsm", label: "smoothing", min: 0, max: 0.9, step: 0.05 },
      { key: "vsz", label: "dot scale", min: 0.5, max: 1.6, step: 0.05 },
      { key: "vzo", label: "zoom", min: 0.6, max: 1.5, step: 0.05 },
    ],
  },
  {
    title: "DOTS · MOTION",
    items: [
      { key: "sp", label: "spacing", min: 4, max: 14, step: 0.5 },
      { key: "sz", label: "dot size", min: 0.6, max: 2.5, step: 0.05 },
      { key: "rd", label: "roundness", min: 0, max: 1, step: 0.05 },
      { key: "mv", label: "ambient mv", min: 0, max: 1.5, step: 0.05 },
      { key: "spd", label: "speed", min: 0.2, max: 2.5, step: 0.05 },
      { key: "gl", label: "glow", min: 0, max: 10, step: 0.5 },
      { key: "jt", label: "jitter", min: 0, max: 1.5, step: 0.05 },
      { key: "trans", label: "morph ms", min: 150, max: 900, step: 10 },
      { key: "sct", label: "cloud scatter", min: 0, max: 2.5, step: 0.05 },
    ],
  },
  {
    title: "SCRAMBLE ZONE",
    items: [
      { key: "zr", label: "radius", min: 40, max: 220, step: 5 },
      { key: "zs", label: "fade soft", min: 0.1, max: 1, step: 0.05 },
      { key: "zb", label: "boost", min: 0, max: 1.2, step: 0.05 },
      { key: "zd", label: "dim outside", min: 0, max: 0.9, step: 0.05 },
      { key: "rp", label: "repel", min: 0, max: 30, step: 1 },
      { key: "tick", label: "tick ms", min: 25, max: 200, step: 5 },
      { key: "chS", label: "char scale", min: 1, max: 2.4, step: 0.1 },
    ],
  },
  {
    title: "RESEARCHER · LOGOS",
    items: [
      { key: "lsz", label: "logo size", min: 0.7, max: 1.8, step: 0.05 },
      { key: "lsp", label: "logo spread", min: 1, max: 1.4, step: 0.02 },
      { key: "ldn", label: "logo density", min: 0.6, max: 2, step: 0.1 },
      { key: "lnr", label: "net reach", min: 0.5, max: 1.5, step: 0.05 },
      { key: "rsp", label: "fan outer", min: 0.9, max: 1.35, step: 0.02 },
      { key: "rw2", label: "fan inner", min: 0.9, max: 1.35, step: 0.02 },
      { key: "rdn", label: "shape dens", min: 0.8, max: 2.4, step: 0.1 },
    ],
  },
];
