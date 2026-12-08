export type SceneKey =
  | "elle"
  | "pulse-atlas"
  | "eye"
  | "researcher"
  | "zbs-index"
  | "harness-doctor"
  | "cartographer"
  | "one-body"
  | "harness-team";

export type BodySystemKey =
  | "eye"
  | "atlas"
  | "pulse"
  | "researcher"
  | "doctor";

export type CharsetMode = "ascii" | "katakana" | "blocks" | "braille";

export interface EngineConfig {
  sp: number;
  sz: number;
  rd: number;
  mv: number;
  spd: number;
  gl: number;
  jt: number;
  tick: number;
  chS: number;
  chaos: number;
  scrDur: number;
  lsz: number;
  lsp: number;
  ldn: number;
  lnr: number;
  rsz: number;
  rdy: number;
  rsp: number;
  rw2: number;
  nsz: number;
  ndy: number;
  rdn: number;
  trans: number;
  sct: number;
  zr: number;
  zs: number;
  zb: number;
  zd: number;
  vst: number;
  vco: number;
  vbr: number;
  vth: number;
  vsm: number;
  vsz: number;
  vzo: number;
  rp: number;
  vax: number;
  vay: number;
  charset: CharsetMode;
}

export interface SceneDef {
  id: string;
  key: SceneKey;
  label: string;
  specs: readonly [string, string, string];
  title: string;
  body: string;
  phrase: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
}

export interface SafeStageRect {
  w: number;
  h: number;
  isNarrow: boolean;
  wSide: number;
  left: number;
  right: number;
  top: number;
  bottom: number;
  stageW: number;
  stageH: number;
  cx: number;
  cy: number;
  size: number;
  ox: number;
  oy: number;
}

export interface GeoStroke {
  p: Array<[number, number]>;
  c: 0 | 1 | 2;
  x: boolean;
  g: string | 0;
  gi: number;
  cx?: number;
  cy?: number;
}

export type GeoDot = [number, number, number, (string | 0)?, number?];

export interface GeoSpec {
  id: string;
  s: GeoStroke[];
  d: GeoDot[];
}

export interface SampledPoint {
  x: number;
  y: number;
  a: number;
  s: number;
  big: 0 | 1;
  r: number;
  g: string | 0;
  gi: number;
  u: number;
  cx?: number;
  cy?: number;
  nx?: number;
  ny?: number;
  tx?: number;
  ty?: number;
  si2?: number;
  k?: number;
}

export interface SampledForm {
  id: string;
  t: SampledPoint[];
  shpN?: Record<number, number>;
}

export interface BodyPoint {
  x: number;
  y: number;
  l: number;
  k: 0 | 1 | 2 | 3 | 4;
}

export type SamplerState =
  | "BOOT_POSTER"
  | "REDUCED_STATIC"
  | "MICRO_WAIT_VIDEO"
  | "MACRO_WAIT_BUFFER"
  | "LIVE_SAMPLING"
  | "AUTOPLAY_BLOCKED"
  | "PAUSED_SCROLL"
  | "PAUSED_HIDDEN"
  | "STALL_RECOVERY"
  | "FALLBACK_POSTER"
  | "DISPOSED";

export interface EngineTelemetry {
  state: SamplerState;
  videoSamples: number;
  activeDots: number;
  fps: number;
  dpr: number;
  p: number;
  reducedMotion: boolean;
  phaseIndex: number;
}
