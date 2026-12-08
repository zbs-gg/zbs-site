import type {
  AtlasOpenLoop,
  ContinuityPack,
  RankedMemory,
  SandboxMemory,
  ScoreBreakdown,
  UserStateKey,
} from "./types";

function tokenize(input: string): string[] {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2);
}

export function computeLexicalMatch(query: string, m: SandboxMemory): number {
  const qTokens = tokenize(query);
  if (qTokens.length === 0) return 1.0;

  const haystack = new Set(
    tokenize(`${m.title} ${m.content} ${m.tags.join(" ")}`),
  );
  let hits = 0;
  for (const tok of qTokens) {
    if (haystack.has(tok)) hits++;
  }
  const ratio = hits / qTokens.length;
  // Keep a non-zero baseline (0.25) when query doesn't strictly match tokens
  // unless query has zero overlap AND we want to allow filtering; wait —
  // let's check: if ratio === 0 and query is explicitly non-matching, caller can see low score or filter!
  return 0.25 + 0.75 * Math.min(1, ratio * 2.2);
}

export function hasQueryMatch(query: string, m: SandboxMemory): boolean {
  const qTokens = tokenize(query);
  if (qTokens.length === 0) return true;
  const hay = `${m.title} ${m.content} ${m.tags.join(" ")}`.toLowerCase();
  return qTokens.some((tok) => hay.includes(tok));
}

export function computeDecay(daysAgo: number, anchor: boolean, anchorAwareDecay: boolean): number {
  const d = Math.max(0, daysAgo);
  if (anchorAwareDecay && anchor) {
    return Math.max(Math.exp(-0.0005 * d), 0.85);
  }
  return Math.exp(-0.005 * d);
}

export function computeStateMultiplier(affinity: number): number {
  // Maps 0..1 affinity smoothly to 0.55..1.35 so switching user state
  // clearly separates congruent vs conflicting memories on the same query.
  const safe = typeof affinity === "number" && Number.isFinite(affinity) ? affinity : 0.5;
  const clamped = Math.max(0, Math.min(1, safe));
  return 0.55 + clamped * 0.8;
}

export function scoreMemory(
  memory: SandboxMemory,
  query: string,
  activeState: UserStateKey,
  anchorAwareDecay: boolean,
): ScoreBreakdown {
  const baseSalience = Math.max(0.1, Math.min(1, memory.baseSalience));
  const lex = computeLexicalMatch(query, memory);
  const decay = computeDecay(memory.daysAgo, memory.anchor, anchorAwareDecay);
  const stateMult = computeStateMultiplier(
    memory.stateAffinities[activeState] ?? 0.5,
  );
  const anchorMult = anchorAwareDecay && memory.anchor ? 1.05 : 1.0;
  const raw = baseSalience * lex * decay * stateMult * anchorMult;
  const finalScore = Number(Math.max(0, Math.min(1.8, raw)).toFixed(3));

  return {
    baseSalience: Number(baseSalience.toFixed(2)),
    lex: Number(lex.toFixed(2)),
    decay: Number(decay.toFixed(2)),
    stateMult: Number(stateMult.toFixed(2)),
    anchorMult: Number(anchorMult.toFixed(2)),
    finalScore,
  };
}

export function rankMemories(opts: {
  memories: SandboxMemory[];
  query: string;
  activeState: UserStateKey;
  anchorAwareDecay: boolean;
  previousOrder?: Map<string, number>;
}): RankedMemory[] {
  const { memories, query, activeState, anchorAwareDecay, previousOrder } = opts;

  const filtered = query.trim()
    ? memories.filter((m) => hasQueryMatch(query, m))
    : memories;

  const scored = filtered.map((memory) => {
    const breakdown = scoreMemory(
      memory,
      query,
      activeState,
      anchorAwareDecay,
    );
    return {
      memory,
      score: breakdown.finalScore,
      breakdown,
      reason:
        memory.stateReasons[activeState] ||
        `Matched state ${activeState} (affinity ${(memory.stateAffinities[activeState] ?? 0.5).toFixed(2)})`,
    };
  });

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.memory.id.localeCompare(b.memory.id);
  });

  return scored.map((item, idx) => {
    const prevIdx = previousOrder?.get(item.memory.id);
    const rankDelta = prevIdx != null ? prevIdx - idx : null;
    return {
      ...item,
      rankIndex: idx,
      rankDelta,
    };
  });
}

export function sortLoopsForState(
  loops: AtlasOpenLoop[],
  activeState: UserStateKey,
): AtlasOpenLoop[] {
  return [...loops].sort((a, b) => {
    const aDone = a.status === "resolved" ? 1 : 0;
    const bDone = b.status === "resolved" ? 1 : 0;
    if (aDone !== bDone) return aDone - bDone;
    return a.statePriority[activeState] - b.statePriority[activeState];
  });
}

export function buildContinuityPack(opts: {
  activeState: UserStateKey;
  query: string;
  anchorAwareDecay: boolean;
  ranked: RankedMemory[];
  loops: AtlasOpenLoop[];
}): ContinuityPack {
  const topMemories = opts.ranked.slice(0, 3).map((r) => ({
    id: r.memory.id,
    title: r.memory.title,
    anchor: r.memory.anchor,
    daysAgo: r.memory.daysAgo,
    score: r.score,
    whySurfaced: r.reason,
  }));

  const sortedLoops = sortLoopsForState(opts.loops, opts.activeState).filter(
    (l) => l.status !== "resolved",
  );

  return {
    schema: "pulse.continuity_pack.v1",
    activeState: opts.activeState,
    query: opts.query,
    anchorAwareDecay: opts.anchorAwareDecay,
    boundary: "local_browser_sandbox_no_raw_transcripts",
    topMemories,
    openLoops: sortedLoops.map((l) => ({
      id: l.id,
      status: l.status,
      title: l.title,
      nextAction: l.stateAction[opts.activeState],
    })),
  };
}
