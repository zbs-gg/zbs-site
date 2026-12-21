import ClientBg from "@/components/client-bg";
import { ScrambleText } from "@/components/scramble-text";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Crumbs } from "@/components/crumbs";
import Link from "next/link";

export const metadata = {
  title: "pulse memory benchmarks | zbs.gg",
  description:
    "Pulse 0.8.x benchmark receipts across selective silence (0/100 unrelated personal-memory leakage), a real multilingual archive (55.83%), and public LoCoMo (78.37% raw-turn, 80.13% equal-model candidate).",
};

type SilenceRow = {
  system: string;
  recall: string;
  fabricated: string;
  leakage: string;
  isOurs?: boolean;
};

type ArchiveRow = {
  system: string;
  supported: string;
  controls: string;
  total: string;
  isOurs?: boolean;
};

type LocomoRow = {
  system: string;
  mode: string;
  correct: string;
  accuracy: string;
  medianTokens: string;
  isOurs?: boolean;
};

const SILENCE_ROWS: SilenceRow[] = [
  { system: "Pulse 0.8.3", recall: "70 / 100", fabricated: "0 / 100", leakage: "0 / 100", isOurs: true },
  { system: "mem0-oss 2.0.12", recall: "70 / 100", fabricated: "4 / 100", leakage: "100 / 100" },
  { system: "MemPalace 3.8.0", recall: "66 / 100", fabricated: "4 / 100", leakage: "100 / 100" },
];

const ARCHIVE_ROWS: ArchiveRow[] = [
  { system: "Pulse 0.8.3", supported: "18.5 / 40", controls: "15 / 20", total: "33.5 / 60 (55.83%)", isOurs: true },
  { system: "Zep Graphiti 0.29.3", supported: "14 / 40", controls: "16 / 20", total: "30.0 / 60 (50.00%)" },
  { system: "mem0 hosted 2.0.12", supported: "6 / 40", controls: "16 / 20", total: "22.0 / 60 (36.67%)" },
];

const LOCOMO_ROWS: LocomoRow[] = [
  { system: "mem0-oss 2.0.12", mode: "equal-model (LLM write)", correct: "1,231 / 1,535", accuracy: "80.20%", medianTokens: "126" },
  { system: "Pulse 0.8.2 candidate", mode: "equal-model extraction (dev)", correct: "1,230 / 1,535", accuracy: "80.13%", medianTokens: "120", isOurs: true },
  { system: "Pulse 0.8.3", mode: "raw-turn (zero LLM write)", correct: "1,203 / 1,535", accuracy: "78.37%", medianTokens: "241", isOurs: true },
  { system: "MemPalace 3.8.0", mode: "native retrieval", correct: "881 / 1,535", accuracy: "57.39%", medianTokens: "600" },
  { system: "Zep Graphiti 0.29.3", mode: "equal-model", correct: "522 / 1,535", accuracy: "34.01%", medianTokens: "62" },
  { system: "mem0-oss 2.0.12", mode: "native (qwen2.5)", correct: "519 / 1,535", accuracy: "33.81%", medianTokens: "71" },
  { system: "claude-mem 13.15.0", mode: "native", correct: "513 / 1,535", accuracy: "33.42%", medianTokens: "236" },
];

export default function BenchPage() {
  return (
    <>
      <ClientBg
        src="/hero-bg-1.mp4"
        fallbackSrc="/pulse-demo.mp4"
        cellSize={8}
        mouseGlowEnabled
        mouseGlowIntensity={0.28}
        mouseGlowRadius={200}
        contrastAdjust={1.25}
        brightnessAdjust={-0.05}
        vignetteIntensity={0.7}
      />

      <SiteHeader variant="flow" />

      <main className="page editorial-page">
        <Crumbs
          trail={[
            { label: "zbs.gg", href: "/" },
            { label: "bench" },
          ]}
        />

        <section className="hero" id="hero">
          <h1 className="hero-line">
            <ScrambleText text="pulse memory benchmarks" />
          </h1>
          <p className="hero-sub">
            <span className="dim">
              August 2026 receipts for Pulse 0.8.x: 0 / 100 unrelated memory leakage on
              selective silence, 55.83% on a real multilingual archive, and 78.37% raw-turn
              (80.13% equal-model candidate) on LoCoMo.{" "}
              <a
                href="https://github.com/zbs-gg/pulse-bench"
                target="_blank"
                rel="noopener noreferrer"
                className="zbs-inline-accent"
                style={{ whiteSpace: "nowrap" }}
              >
                Verified JSON receipts →
              </a>
            </span>
          </p>
        </section>

        <section className="evidence">
          <h2 className="section-label" id="silence-caption">
            <ScrambleText text="// selective silence holdout (100 scenarios)" />
          </h2>
          <div
            className="bench-table-wrap"
            tabIndex={0}
            role="region"
            aria-labelledby="silence-caption"
          >
            <table className="bench-table">
              <thead>
                <tr>
                  <th scope="col">system</th>
                  <th scope="col">supported correct</th>
                  <th scope="col">fabricated</th>
                  <th scope="col">unrelated memory leaked</th>
                </tr>
              </thead>
              <tbody>
                {SILENCE_ROWS.map((row) => (
                  <tr key={row.system} className={row.isOurs ? "ours" : ""}>
                    <th scope="row" className="sys">{row.system}</th>
                    <td className="num">{row.recall}</td>
                    <td className={row.isOurs ? "num holo" : "num dim"}>{row.fabricated}</td>
                    <td className={row.isOurs ? "num holo" : "num dim"}>{row.leakage}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="ev-note">
            Accuracy ties mem0 at 70 / 100. The difference is silence: on unrelated
            prompts, mem0 and MemPalace returned personal memory 100 times out of 100;
            Pulse returned zero. Zep Graphiti did not finish this run, so we left its
            row out. This holdout ran once per system; future checks need a fresh
            scenario set.
          </p>

          <h2 className="section-label" id="archive-caption" style={{ marginTop: "3rem" }}>
            <ScrambleText text="// real multilingual archive (40 supported + 20 controls)" />
          </h2>
          <div
            className="bench-table-wrap"
            tabIndex={0}
            role="region"
            aria-labelledby="archive-caption"
          >
            <table className="bench-table">
              <thead>
                <tr>
                  <th scope="col">system</th>
                  <th scope="col">supported (of 40)</th>
                  <th scope="col">controls (of 20)</th>
                  <th scope="col">total (of 60)</th>
                </tr>
              </thead>
              <tbody>
                {ARCHIVE_ROWS.map((row) => (
                  <tr key={row.system} className={row.isOurs ? "ours" : ""}>
                    <th scope="row" className="sys">{row.system}</th>
                    <td className={row.isOurs ? "num holo" : "num dim"}>{row.supported}</td>
                    <td className="num dim">{row.controls}</td>
                    <td className={row.isOurs ? "num holo" : "num"}>{row.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="ev-note">
            Atomic rescore over 71 sub-parts (partial credit 0.5 for compound questions),
            same judge (gpt-5.6-sol/max). We excluded MemPalace after our 2026-09-01
            audit caught a setup mistake: our run fed a Russian archive through its
            English-only default all-MiniLM-L6-v2 embedder while Pulse and Zep ran
            multilingual bge-m3. We removed that row until we rerun it fairly. A
            separate 300-question holdout stays sealed.
          </p>

          <h2 className="section-label" id="locomo-caption" style={{ marginTop: "3rem" }}>
            <ScrambleText text="// public locomo (1,535 eligible questions)" />
          </h2>
          <div
            className="bench-table-wrap"
            tabIndex={0}
            role="region"
            aria-labelledby="locomo-caption"
          >
            <table className="bench-table">
              <thead>
                <tr>
                  <th scope="col">system</th>
                  <th scope="col">mode</th>
                  <th scope="col">correct</th>
                  <th scope="col">accuracy</th>
                  <th scope="col">median tokens</th>
                </tr>
              </thead>
              <tbody>
                {LOCOMO_ROWS.map((row) => (
                  <tr key={`${row.system}-${row.mode}`} className={row.isOurs ? "ours" : ""}>
                    <th scope="row" className="sys">{row.system}</th>
                    <td className="num dim">{row.mode}</td>
                    <td className="num dim">{row.correct}</td>
                    <td className={row.isOurs ? "num holo" : "num"}>{row.accuracy}</td>
                    <td className="num faint">{row.medianTokens}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="ev-note">
            Same 10 official conversations and gpt-5.4 (low) answerer/judge inside one
            harness. The Pulse 0.8.2 candidate row (1,230 / 1,535, max 198 tokens, 70.8 ms
            warm p95) is a development candidate run using write-time extraction; Pulse
            0.8.3 raw-turn runs with zero write-time LLM calls. Synthetic LoCoMo rankings
            do not predict real-archive recall: mem0 leads equal-model LoCoMo at 80.20%
            and answers 6 / 40 supported questions on the real archive above.
          </p>

          <h2 className="section-label" style={{ marginTop: "3rem" }}>
            <ScrambleText text="// receipts &amp; retired prototype" />
          </h2>
          <ul className="ev-rows">
            <li>
              <span className="ev-key">Aggregate receipts</span>
              <span className="ev-val">
                <a
                  href="https://github.com/zbs-gg/pulse-bench"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <em>github.com/zbs-gg/pulse-bench</em>
                </a>:{" "}
                SHA-256 linked JSON summaries, zero personal text, runnable verifier
                (<code>python3 scripts/verify.py</code>).
              </span>
            </li>
            <li>
              <span className="ev-key">Engine repo</span>
              <span className="ev-val">
                <a
                  href="https://github.com/zbs-gg/pulse"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <em>github.com/zbs-gg/pulse</em>
                </a>:{" "}
                Pulse Personal local-first Go daemon, SQLite store, BGE-M3 retrieval,
                and MCP connector.{" "}
                <Link href="/pulse" className="zbs-inline-accent">
                  Read /pulse →
                </Link>
              </span>
            </li>
            <li>
              <span className="ev-key">Retired prototype</span>
              <span className="ev-val">
                The May–June 2026 Pulse v3 research preprint and probe suite are archived
                and private. An August 2026 audit showed 30 of its 35 probes supplied
                hidden state, biometrics, or graph links that shipped Pulse never receives.
                We retired those numbers.
              </span>
            </li>
            <li>
              <span className="ev-key">Next architecture</span>
              <span className="ev-val">
                A separate local Rust/FTS5 daemon architecture is in active internal use
                with tiered file indexing and epoch rotation. It has no public benchmark
                claim yet and stays outside these tables until run under a frozen holdout.
              </span>
            </li>
          </ul>
        </section>

        <SiteFooter />
      </main>
    </>
  );
}
