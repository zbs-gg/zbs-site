import ClientBg from "@/components/client-bg";
import { ScrambleText } from "@/components/scramble-text";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Crumbs } from "@/components/crumbs";
import { CopyButton } from "@/components/copy-button";
import { TwoQualities } from "@/components/pulse/qualities";
import { TheProblem } from "@/components/pulse/problem";
import { Comparison } from "@/components/pulse/comparison";
import { InstallButtons, StickyInstallBar } from "@/components/pulse/install";
import Link from "next/link";

export const metadata = {
  title: "pulse: local-first memory for AI coding agents | zbs.gg",
  description:
    "Pulse gives Codex, Claude Code, Cursor, and OpenCode local-first project memory over SQLite and BGE-M3. It stays silent on unrelated prompts, fails open, and keeps raw transcripts off by default.",
};

const stableCommand = "npx -y @zbs-gg/pulse@0.7.2 init codex";
const previewCommand = "npx -y @zbs-gg/pulse@preview init claude-code";

export default function PulsePage() {
  return (
    <>
      <ClientBg
        src="/hero-bg-1.mp4"
        fallbackSrc="/pulse-demo.mp4"
        cellSize={8}
        mouseGlowEnabled
        mouseGlowIntensity={0.3}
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
            { label: "pulse" },
          ]}
        />

        <section className="hero install-hero" id="hero">
          <h1 className="hero-line">
            <ScrambleText text="Local memory that stays quiet until needed." />
          </h1>
          <p className="install-lede">
            Pulse Personal runs locally inside Codex, Claude Code, Cursor, and
            OpenCode over SQLite and BGE-M3. It recalls relevant project decisions
            in a small context budget, stays silent on unrelated questions, and
            exposes one write tool (<code>pulse_memory</code>) with raw transcript
            capture off by default.
          </p>

          <div className="cmd-block" aria-label="Pulse Personal stable install">
            <span className="cmd-label">stable 0.7.2 (Apple Silicon) / @preview 0.8.3</span>
            <div className="cmd-row" style={{ marginBottom: "0.6rem" }}>
              <code>{stableCommand}</code>
              <CopyButton text={stableCommand} label="copy command" />
            </div>
            <div className="cmd-row">
              <code>{previewCommand}</code>
              <CopyButton text={previewCommand} label="copy preview" />
            </div>
          </div>

          <p className="status-line">
            <span className="live">● live on npm</span> / 0.7.2 stable / 0.8.3 preview /
            local SQLite + BGE-M3 / fail-open /{" "}
            <Link href="/bench" className="zbs-inline-accent" style={{ whiteSpace: "nowrap" }}>
              Benchmark receipts (/bench) →
            </Link>{" "}
            /{" "}
            <Link href="/app" className="zbs-inline-accent" style={{ whiteSpace: "nowrap" }}>
              Browser sandbox (/app) →
            </Link>
          </p>
        </section>

        <TwoQualities />
        <TheProblem />

        <section className="evidence" id="architecture">
          <h2 className="section-label">
            <ScrambleText text="// how it works on your machine" />
          </h2>
          <ul className="ev-rows">
            <li>
              <span className="ev-key">Local store</span>
              <span className="ev-val">
                One SQLite vault per owner on disk, indexed locally with BGE-M3. No
                cloud account, Docker stack, or backend LLM key required.
              </span>
            </li>
            <li>
              <span className="ev-key">One write tool</span>
              <span className="ev-val">
                Agents call <code>pulse_memory</code> during ordinary turns to store
                compact decisions, constraints, open questions, and corrections.
                The daemon rejects secrets, local paths, and raw transcripts.
              </span>
            </li>
            <li>
              <span className="ev-key">Fail-open boundary</span>
              <span className="ev-val">
                If the daemon stops or errors, file edits, shell tools, and session
                controls keep running normally without blocking the host or triggering
                extra turns.
              </span>
            </li>
            <li>
              <span className="ev-key">Memory Home</span>
              <span className="ev-val">
                Run <code>pulse home</code> to inspect, edit, or delete records and
                verify last recall/write receipts without storing prompt text.
              </span>
            </li>
            <li>
              <span className="ev-key">Next generation</span>
              <span className="ev-val">
                Internal workflows are testing a lightweight Rust + SQLite FTS5 daemon
                with tiered file indexing and epoch rotation. It ships only after
                passing a frozen holdout suite.
              </span>
            </li>
          </ul>
        </section>

        <Comparison />

        <section className="evidence" id="install">
          <h2 className="section-label">
            <ScrambleText text="// install" />
          </h2>
          <InstallButtons />
        </section>

        <SiteFooter />
      </main>

      <StickyInstallBar hideWhenInstallVisible hideWhileHeroVisible />
    </>
  );
}
