import { ScrambleText } from "@/components/scramble-text";

export function Comparison() {
  return (
    <section className="evidence" id="compare">
      <h2 className="section-label">
        <ScrambleText text="// pulse vs alternatives" />
      </h2>

      <p className="install-lede">
        Each tool fits a different workflow and carries a different architectural
        tradeoff.
      </p>

      <div className="install-cols">
        <article>
          <h3>claude-mem</h3>
          <ul>
            <li>
              <em style={{ color: "var(--fg)", fontStyle: "normal" }}>fit:</em>{" "}
              automatic capture tightly integrated inside Claude Code sessions
            </li>
            <li>
              <em style={{ color: "var(--fg)", fontStyle: "normal" }}>tradeoff:</em>{" "}
              single-host scope and noisier context injection on unrelated turns
            </li>
          </ul>
        </article>

        <article>
          <h3>Mem0 / Zep</h3>
          <ul>
            <li>
              <em style={{ color: "var(--fg)", fontStyle: "normal" }}>fit:</em>{" "}
              managed cloud memory APIs for multi-user apps you build yourself
            </li>
            <li>
              <em style={{ color: "var(--fg)", fontStyle: "normal" }}>tradeoff:</em>{" "}
              cloud dependency and eager retrieval on unrelated turns (mem0 leaked
              personal facts 100/100 on our holdout; Zep did not complete that run)
            </li>
          </ul>
        </article>

        <article>
          <h3>Pulse Personal</h3>
          <ul>
            <li>
              local SQLite + BGE-M3 shared across Codex, Claude Code, Cursor, and
              OpenCode
            </li>
            <li>
              silent on unrelated queries, bounded context budget, fail-open hooks
            </li>
            <li>
              no cloud account or raw transcript capture by default
            </li>
          </ul>
        </article>
      </div>

      <p className="ev-note faint">
        Benchmark figures and SHA-256 receipts live at{" "}
        <a href="/bench">zbs.gg/bench</a>.
      </p>
    </section>
  );
}
