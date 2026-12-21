import { SITE_META } from "@/lib/site-meta";
import type { BodySystemKey, SceneDef } from "./types";

export const SCENES: readonly SceneDef[] = [
  {
    id: "01",
    key: "core",
    label: "Local Agent Tools",
    specs: [
      "Local-first macOS & CLI",
      "Works with Codex & Claude",
      "No cloud account required",
    ],
    title: "Local tools for AI agents.",
    body: "ZBS GG builds practical tools that run on your own machine: screen and call indexing, primary-source deep research, and a dated catalog of AI tools.",
    phrase: "Keep your context and evidence on your disk.",
    ctaLabel: "Explore ZBS Eye",
    ctaHref: SITE_META.routes.eye,
  },
  {
    id: "02",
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
    id: "03",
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
    id: "04",
    key: "zbs-index",
    label: "ZBS Index",
    specs: [
      "23,822 catalog entities",
      "5,660 MCPs / 110k tools",
      "Source + date per field",
    ],
    title: "Dated AI tool catalog.",
    body: "A deterministic catalog of 23,822 AI entities where every field names its source and observation date. Signals stay separate, and dead links remain visible.",
    phrase: "Source and date on every field. No blended scores.",
    ctaLabel: "Browse ZBS Index ↗",
    ctaHref: SITE_META.routes.indexExternal,
  },
];

export const BODY_SYSTEMS: ReadonlyArray<{
  key: BodySystemKey;
  index: number;
  label: string;
  role: string;
}> = [
  { key: "eye", index: 0, label: "eye", role: "screen + call index" },
  { key: "researcher", index: 1, label: "researcher", role: "builds playbooks" },
];
