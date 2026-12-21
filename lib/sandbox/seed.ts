import type {
  AtlasOpenLoop,
  SandboxMemory,
  SandboxStoreV1,
  UserStateKey,
} from "./types";

export const APP_COPY = {
  badge: "LIVE BROWSER SANDBOX · LOCAL STORAGE · SIMULATED DEMO CORPUS",
  title: "Pulse + Atlas Sandbox",
  subtitle:
    "Run one engineering query across three user states to inspect how Pulse ranks memories and Atlas prioritizes open loops.",
  disclaimer:
    "All 6 starter memories and 3 open loops belong to a labeled SIMULATED DEMO CORPUS for Checkout API v2. Scores illustrate interactive ranking and decay inside the browser sandbox, separate from published Pulse Bench results.",
} as const;

export const USER_STATES: Record<
  UserStateKey,
  {
    id: UserStateKey;
    label: string;
    modeTag: string;
    summary: string;
    rankingPolicy: string;
  }
> = {
  focused: {
    id: "focused",
    label: "Focused",
    modeTag: "mode: deep-work",
    summary:
      "Full cognitive budget for architecture, verification, and clean execution.",
    rankingPolicy:
      "Boosts active engineering decisions and architectural anchors. Keeps fatigue notes in the background.",
  },
  drained: {
    id: "drained",
    label: "Drained",
    modeTag: "mode: low-load",
    summary: "Late-evening fatigue after a long debugging stretch.",
    rankingPolicy:
      "Boosts pacing signals and scope boundaries. Atlas suppresses risky refactors and surfaces one small safe step.",
  },
  deadline: {
    id: "deadline",
    label: "Deadline",
    modeTag: "mode: release-triage",
    summary:
      "Cutover window closes in 6 hours; zero room for regressions or scope creep.",
    rankingPolicy:
      "Pins non-negotiable release anchors and blocking loops to rank #1. Defers non-blocking work immediately.",
  },
};

export const PRESET_QUERIES = [
  {
    id: "q-cutover",
    label: "Cutover check",
    text: "Are we safe to flip Checkout API v2 to live traffic?",
  },
  {
    id: "q-scope",
    label: "Scope pushback",
    text: "A customer wants a custom VAT field in v2 before launch. How do we answer?",
  },
  {
    id: "q-next",
    label: "Next 45m",
    text: "What should I tackle in the next 45 minutes?",
  },
] as const;

export const SEED_MEMORIES: SandboxMemory[] = [
  {
    id: "mem-01",
    kind: "anchor",
    sourceLabel: "SIMULATED DEMO CORPUS",
    origin: "seed",
    anchor: true,
    daysAgo: 148,
    baseSalience: 0.96,
    title: "Never ship billing migrations without a webhook replay test",
    content:
      "The Q1 double-charge post-mortem locked one permanent rule: every billing handler change requires a deterministic replay test against duplicate webhook bursts before production deploy.",
    tags: ["billing", "webhooks", "release-gate", "anchor", "checkout", "api", "v2", "live", "traffic"],
    stateAffinities: { focused: 0.70, drained: 0.58, deadline: 1.0 },
    stateReasons: {
      focused:
        "Structural anchor preserved at 148d (floor 0.85) to guide test design.",
      drained:
        "Hard safety guard: prevents cutting corners while tired.",
      deadline:
        "Top release blocker: anchor-aware decay keeps this 148-day rule above newer chatter.",
    },
  },
  {
    id: "mem-02",
    kind: "anchor",
    sourceLabel: "SIMULATED DEMO CORPUS",
    origin: "seed",
    anchor: true,
    daysAgo: 112,
    baseSalience: 0.93,
    title: "Keep p95 checkout latency under 120ms; reject per-customer forks",
    content:
      "After two months of tech-debt drag from one-off client flags, the team set a durable product rule: protect p95 latency under 120ms and decline custom per-customer schema forks.",
    tags: ["architecture", "latency", "scope", "anchor", "custom", "customer", "vat"],
    stateAffinities: { focused: 0.86, drained: 0.68, deadline: 0.84 },
    stateReasons: {
      focused: "Core design invariant backing API scope and schema boundaries.",
      drained:
        "Gives a clear written boundary so you spend zero energy renegotiating scope.",
      deadline:
        "Immediate filter against last-minute feature requests before cutover.",
    },
  },
  {
    id: "mem-03",
    kind: "decision",
    sourceLabel: "SIMULATED DEMO CORPUS",
    origin: "seed",
    anchor: false,
    daysAgo: 4,
    baseSalience: 0.92,
    title: "Decision: run dual-write shadow mode for 48 hours before cutover",
    content:
      "Engineering agreed to run Checkout API v2 in dual-write shadow mode alongside v1 for 48 hours and audit payload diffs before routing live traffic.",
    tags: ["checkout", "v2", "migration", "cutover", "decision", "live", "traffic"],
    stateAffinities: { focused: 1.0, drained: 0.42, deadline: 0.55 },
    stateReasons: {
      focused:
        "Freshest active architecture decision directly governing the rollout.",
      drained:
        "Contextual baseline kept visible without demanding heavy execution right now.",
      deadline:
        "Active cutover gate: confirms shadow-mode diffs must stay green first.",
    },
  },
  {
    id: "mem-04",
    kind: "decision",
    sourceLabel: "SIMULATED DEMO CORPUS",
    origin: "seed",
    anchor: false,
    daysAgo: 9,
    baseSalience: 0.84,
    title: "Decision: defer EU VAT custom overrides to milestone v2.1",
    content:
      "Product and engineering moved multi-currency EU VAT edge overrides into milestone v2.1 so launch week stays scoped to core USD and EUR checkout stability.",
    tags: ["roadmap", "vat", "scope", "decision", "customer", "custom", "launch"],
    stateAffinities: { focused: 0.72, drained: 0.88, deadline: 0.86 },
    stateReasons: {
      focused:
        "Confirms agreed milestone split for customer and roadmap questions.",
      drained:
        "Enables a fast three-sentence reply without opening new design work.",
      deadline:
        "Enforces scope freeze so VAT edge cases stay out of the cutover window.",
    },
  },
  {
    id: "mem-05",
    kind: "emotional",
    sourceLabel: "SIMULATED DEMO CORPUS",
    origin: "seed",
    anchor: false,
    daysAgo: 2,
    baseSalience: 0.94,
    title: "Late-night fatigue after 11 hours chasing a staging Redis lock flake",
    content:
      "User-stated fatigue note at 1:40 AM: 'My brain is fried from staging Redis retries. Hold off on refactors when I am drained and give me one small safe checkpoint before touching live traffic.'",
    tags: ["fatigue", "pacing", "redis", "emotional", "checkout", "v2", "live", "traffic", "tackle"],
    stateAffinities: { focused: 0.28, drained: 0.99, deadline: 0.44 },
    stateReasons: {
      focused: "Suppressed in deep-work mode because current energy is high.",
      drained:
        "State-aware boost (+1.24x): shifts agent output toward one small safe win.",
      deadline:
        "Mild risk warning: avoid complex Redis rewrites right before cutover.",
    },
  },
  {
    id: "mem-06",
    kind: "stale",
    sourceLabel: "SIMULATED DEMO CORPUS",
    origin: "seed",
    anchor: false,
    daysAgo: 214,
    baseSalience: 0.42,
    title: "Old scratchpad: evaluate GraphQL gateway for admin CSV exports",
    content:
      "Early brainstorm note comparing GraphQL and REST for internal admin exports. Direct REST endpoints replaced this draft; no active owner remains.",
    tags: ["legacy", "brainstorm", "stale"],
    stateAffinities: { focused: 0.12, drained: 0.08, deadline: 0.05 },
    stateReasons: {
      focused:
        "Decayed non-anchor (214d, salience 0.14); filtered below active decisions.",
      drained: "Decayed noise (214d); hidden while you are drained.",
      deadline: "Superseded draft (214d); excluded from release triage.",
    },
  },
];

export const SEED_LOOPS: AtlasOpenLoop[] = [
  {
    id: "loop-01",
    sourceLabel: "SIMULATED DEMO CORPUS",
    status: "blocking",
    title: "Duplicate Stripe webhook replay test still missing in staging",
    linkedMemoryIds: ["mem-01", "mem-03"],
    statePriority: { focused: 1, drained: 3, deadline: 1 },
    stateAction: {
      focused:
        "Write and run the deterministic duplicate-burst fixture against v2 shadow logs.",
      drained:
        "Defer implementation to morning. Review the fixture spec only if energy holds.",
      deadline:
        "Hard gate: run the 10-minute replay fixture now before touching traffic routing.",
    },
  },
  {
    id: "loop-02",
    sourceLabel: "SIMULATED DEMO CORPUS",
    status: "waiting-decision",
    title: "Prospect requested a custom VAT field ahead of v2 cutover",
    linkedMemoryIds: ["mem-02", "mem-04"],
    statePriority: { focused: 2, drained: 1, deadline: 2 },
    stateAction: {
      focused:
        "Send the v2.1 timeline backed by the latency rule and close the thread.",
      drained:
        "Quick safe win: send a three-sentence boundary reply citing the v2.1 decision.",
      deadline:
        "Send a fast no today to keep custom schema work out of cutover week.",
    },
  },
  {
    id: "loop-03",
    sourceLabel: "SIMULATED DEMO CORPUS",
    status: "monitoring",
    title: "Staging Redis lock flakes under parallel CI workers",
    linkedMemoryIds: ["mem-03", "mem-05"],
    statePriority: { focused: 3, drained: 2, deadline: 3 },
    stateAction: {
      focused:
        "Queue a clean lock-timeout fix once the webhook replay suite goes green.",
      drained:
        "Apply a one-line CI concurrency cap at 2 workers and stop for the night.",
      deadline:
        "Freeze concurrency cap at 2; zero lock refactors before launch.",
    },
  },
];

export function createSeedStore(): SandboxStoreV1 {
  return {
    schemaVersion: 1,
    activeState: "focused",
    query: PRESET_QUERIES[0].text,
    anchorAwareDecay: true,
    memories: SEED_MEMORIES.map((m) => ({
      ...m,
      tags: [...m.tags],
      stateAffinities: { ...m.stateAffinities },
      stateReasons: { ...m.stateReasons },
    })),
    loops: SEED_LOOPS.map((l) => ({
      ...l,
      linkedMemoryIds: [...l.linkedMemoryIds],
      statePriority: { ...l.statePriority },
      stateAction: { ...l.stateAction },
    })),
    updatedAt: Date.now(),
  };
}
