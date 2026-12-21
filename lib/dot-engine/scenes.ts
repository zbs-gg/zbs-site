import { SITE_META } from "@/lib/site-meta";
import type { BodySystemKey, SceneDef } from "./types";

export const SCENES: readonly SceneDef[] = [
  {
    id: "01",
    key: "core",
    label: "Local Agent Core",
    specs: [
      "Works with any AI model",
      "Local SQLite memory core",
      "Inspectable local files",
    ],
    title: "Local memory for agents.",
    body: "Switching models or opening a new chat wipes prior context. ZBS GG stores your decisions and open loops on local disk so any MCP agent can read them.",
    phrase: "Keep agent context on your disk across models.",
    ctaLabel: "Open live sandbox",
    ctaHref: SITE_META.routes.app,
  },
  {
    id: "02",
    key: "pulse-atlas",
    label: "Pulse + Atlas",
    specs: [
      "Go + TS engine",
      "State-aware MCP retrieval",
      "Atlas open-loop ledger",
    ],
    title: "Memory with state.",
    body: "Pulse ranks local agent memory by your working state and protects pinned anchors from decay. Atlas runs on top to track open loops that need action today.",
    phrase: "Same query ranks differently when you are drained.",
    ctaLabel: "Launch live app",
    ctaHref: SITE_META.routes.app,
    secondaryCtaLabel: "Explore Pulse",
    secondaryCtaHref: SITE_META.routes.pulse,
  },
  {
    id: "03",
    key: "eye",
    label: "ZBS Eye",
    specs: [
      "Notarized Swift app",
      "On-device OCR + audio",
      "Local REST + MCP",
    ],
    title: "Searchable Mac memory.",
    body: "ZBS Eye indexes your screen and meeting audio natively on Apple Silicon. Search past work on disk or serve exact slices to your agents over local MCP.",
    phrase: "Everything stays on disk with no cloud account.",
    ctaLabel: "Explore ZBS Eye",
    ctaHref: SITE_META.routes.eye,
  },
  {
    id: "04",
    key: "researcher",
    label: "ZBS Researcher",
    specs: [
      "Claude Code + Codex skill",
      "RU + EN primary threads",
      "playbook.html + JSON",
    ],
    title: "Goal-driven deep research.",
    body: "ZBS Researcher reads primary threads and video transcripts while tracking contradictions. Each run writes an offline playbook.html and agent-context.json.",
    phrase: "Primary sources cited, missing access logged.",
    ctaLabel: "View ZBS Researcher ↗",
    ctaHref: SITE_META.routes.researcherRepo,
  },
  {
    id: "05",
    key: "zbs-index",
    label: "ZBS Index",
    specs: [
      "23,822 catalog entities",
      "5,660 MCPs · 110k tools",
      "Source + date per field",
    ],
    title: "Dated AI tool catalog.",
    body: "A deterministic catalog of 23,822 AI entities where every field names its source and observation date. Signals stay separate, and dead links remain visible.",
    phrase: "Source and date on every field. No blended scores.",
    ctaLabel: "Browse ZBS Index ↗",
    ctaHref: SITE_META.routes.indexExternal,
  },
  {
    id: "06",
    key: "harness-doctor",
    label: "Harness Doctor",
    specs: [
      "Codex + Claude audit",
      "Read-only history scan",
      "No raw logs stored",
    ],
    title: "Audit your harness.",
    body: "Harness Doctor scans Codex and Claude Code logs read-only. It flags repeated corrections and suggests exact harness fixes you approve and apply yourself.",
    phrase: "Read the failure logs before rewriting prompts.",
    ctaLabel: "Install CLI + Doctor",
    ctaHref: `${SITE_META.routes.preview}#agent`,
  },
  {
    id: "07",
    key: "cartographer",
    label: "Cartographer",
    specs: [
      "Falsifiable decision map",
      "Evidence for + against",
      "Append-only MCP kernel",
    ],
    title: "Falsifiable work maps.",
    body: "Cartographer stores your working rules as testable claims. Deterministic code weighs cases for and against each rule before your agents rely on it.",
    phrase: "Rules hold until real counterexamples break them.",
    ctaLabel: "Inspect Cartographer",
    ctaHref: SITE_META.routes.cartographer,
  },
  {
    id: "08",
    key: "one-body",
    label: "Modular Stack",
    specs: [
      "Shared local SQLite",
      "5 modular MCP tools",
      "Any MCP agent client",
    ],
    title: "Modular agent stack.",
    body: "Eye indexes calls, Pulse ranks memory, Atlas tracks loops, Researcher builds playbooks, and Doctor audits runs. Run any module standalone or wire them over MCP.",
    phrase: "Works inside Claude Code, Codex, or your own agent.",
    ctaLabel: "Read Benchmarks",
    ctaHref: SITE_META.routes.bench,
  },
  {
    id: "09",
    key: "harness-team",
    label: "Harness Team",
    specs: [
      "Shared project scope",
      "Private local vaults",
      "Closed team pilot",
    ],
    title: "Shared project memory.",
    body: "Share approved project decisions across Codex, Claude Code, and Cursor while personal agent memory stays on each developer's disk. Currently in a closed team pilot.",
    phrase: "Sync team decisions and keep raw chats local.",
    ctaLabel: "Launch live app",
    ctaHref: SITE_META.routes.app,
    secondaryCtaLabel: "Request pilot access",
    secondaryCtaHref: `mailto:${SITE_META.founder.links.emailTeam}`,
  },
];

export const BODY_SYSTEMS: ReadonlyArray<{
  key: BodySystemKey;
  index: number;
  label: string;
  role: string;
}> = [
  { key: "eye", index: 0, label: "eye", role: "screen + call index" },
  { key: "atlas", index: 1, label: "atlas", role: "tracks open loops" },
  { key: "pulse", index: 2, label: "pulse", role: "ranks memory by state" },
  { key: "researcher", index: 3, label: "researcher", role: "builds playbooks" },
  { key: "doctor", index: 4, label: "doctor", role: "audits agent logs" },
];
