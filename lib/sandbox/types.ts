export type UserStateKey = "focused" | "drained" | "deadline";

export type MemoryKind = "anchor" | "decision" | "emotional" | "stale";

export interface SandboxMemory {
  id: string;
  kind: MemoryKind;
  sourceLabel: "SIMULATED DEMO CORPUS";
  origin: "seed" | "user";
  anchor: boolean;
  daysAgo: number;
  baseSalience: number;
  title: string;
  content: string;
  tags: string[];
  stateAffinities: Record<UserStateKey, number>;
  stateReasons: Record<UserStateKey, string>;
}

export interface AtlasOpenLoop {
  id: string;
  sourceLabel: "SIMULATED DEMO CORPUS";
  status: "blocking" | "waiting-decision" | "monitoring" | "resolved";
  title: string;
  linkedMemoryIds: string[];
  statePriority: Record<UserStateKey, 1 | 2 | 3>;
  stateAction: Record<UserStateKey, string>;
}

export interface ScoreBreakdown {
  baseSalience: number;
  lex: number;
  decay: number;
  stateMult: number;
  anchorMult: number;
  finalScore: number;
}

export interface RankedMemory {
  memory: SandboxMemory;
  score: number;
  breakdown: ScoreBreakdown;
  reason: string;
  rankIndex: number;
  rankDelta: number | null;
}

export interface ContinuityPack {
  schema: "pulse.continuity_pack.v1";
  activeState: UserStateKey;
  query: string;
  anchorAwareDecay: boolean;
  boundary: "local_browser_sandbox_no_raw_transcripts";
  topMemories: Array<{
    id: string;
    title: string;
    anchor: boolean;
    daysAgo: number;
    score: number;
    whySurfaced: string;
  }>;
  openLoops: Array<{
    id: string;
    status: AtlasOpenLoop["status"];
    title: string;
    nextAction: string;
  }>;
}

export interface SandboxStoreV1 {
  schemaVersion: 1;
  activeState: UserStateKey;
  query: string;
  anchorAwareDecay: boolean;
  memories: SandboxMemory[];
  loops: AtlasOpenLoop[];
  updatedAt: number;
}
