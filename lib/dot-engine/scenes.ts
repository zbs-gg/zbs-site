import { SITE_META } from "@/lib/site-meta";
import type { BodySystemKey, SceneDef } from "./types";

export const SCENES: readonly SceneDef[] = [
  {
    id: "01",
    key: "elle",
    label: "Elle Companion",
    specs: [
      "Model-agnostic continuity",
      "Local-first SQLite core",
      "Inspectable provenance",
    ],
    title: "Elle holds continuity.",
    body: "Switching models or opening a new session wipes your prior decisions. Elle holds your work history and open loops outside any single AI vendor.",
    phrase: "Models rotate. Your context stays.",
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
    body: "Pulse ranks local agent memories by your current state and keeps structural anchors sharp. Atlas runs on top, tracking open loops that need action today.",
    phrase: "Same query, different state, different recall.",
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
    body: "ZBS Eye indexes your screen and meeting audio natively on Apple Silicon. Search any past moment locally or pass bounded evidence to agents over MCP.",
    phrase: "Zero cloud. Zero account. Stays local.",
    ctaLabel: "Explore ZBS Eye",
    ctaHref: SITE_META.routes.eye,
  },
  {
    id: "04",
    key: "researcher",
    label: "Researcher + Index",
    specs: [
      "23 source connectors",
      "Playbook + JSON dossier",
      "Dated tool registry",
    ],
    title: "Source-tracked AI research.",
    body: "ZBS Researcher pulls primary evidence across 23 connectors into cited playbooks and JSON dossiers. ZBS Index tracks live MCP servers and harnesses with observation dates.",
    phrase: "Every claim carries a dated source.",
    ctaLabel: "Browse ZBS Index ↗",
    ctaHref: SITE_META.routes.indexExternal,
    secondaryCtaLabel: "View Researcher ↗",
    secondaryCtaHref: SITE_META.routes.researcherRepo,
  },
  {
    id: "05",
    key: "harness-doctor",
    label: "Harness Doctor",
    specs: [
      "Codex + Claude audit",
      "Read-only history scan",
      "Zero raw persistence",
    ],
    title: "Audit your harness.",
    body: "Harness Doctor runs a read-only audit on Codex and Claude Code histories. It recovers your goal and repeated corrections, proposing bounded repairs without automatic edits.",
    phrase: "Diagnose the loop before patching prompts.",
    ctaLabel: "Install CLI + Doctor",
    ctaHref: `${SITE_META.routes.preview}#agent`,
  },
  {
    id: "06",
    key: "cartographer",
    label: "Cartographer Map",
    specs: [
      "Falsifiable decision map",
      "Evidence for + against",
      "Append-only MCP kernel",
    ],
    title: "Falsifiable work maps.",
    body: "Cartographer models how you make decisions as testable hypotheses. Deterministic code weighs separate evidence for and against each rule, so agents act on confirmed patterns.",
    phrase: "Code derives status. Counterexamples move maps.",
    ctaLabel: "Inspect Cartographer",
    ctaHref: SITE_META.routes.cartographer,
  },
  {
    id: "07",
    key: "one-body",
    label: "One Body",
    specs: [
      "Shared local substrate",
      "Modular MCP tools",
      "Zero vendor lock-in",
    ],
    title: "Not a hub. A body.",
    body: "Eye captures local evidence, Pulse ranks durable memory, Atlas tracks live loops, and Cartographer tests patterns. Each module runs standalone or connects inside Elle over MCP.",
    phrase: "One companion across every tool.",
    ctaLabel: "Read Emo.Bench",
    ctaHref: SITE_META.routes.bench,
  },
  {
    id: "08",
    key: "harness-team",
    label: "Harness Team",
    specs: [
      "Shared project scope",
      "Private local vaults",
      "Closed team pilot",
    ],
    title: "Shared decisions, private minds.",
    body: "Sync vetted project decisions across Codex, Claude Code, and Cursor while every person's private memory stays on disk. Team continuity runs in a closed pilot today.",
    phrase: "Team memory without dumping raw chats.",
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
  { key: "eye", index: 0, label: "eye", role: "sees screen + calls" },
  { key: "atlas", index: 1, label: "atlas", role: "tracks open loops" },
  { key: "pulse", index: 2, label: "pulse", role: "ranks state + anchors" },
  { key: "researcher", index: 3, label: "researcher", role: "pulls sources" },
  { key: "doctor", index: 4, label: "doctor", role: "audits harness health" },
];
