import { ScrambleText } from "@/components/scramble-text";

export function TheProblem() {
  return (
    <section className="evidence" id="problem">
      <h2 className="section-label">
        <ScrambleText text="// why teams turn agent memory off" />
      </h2>

      <p className="install-lede">
        Teams switch agent memory off the first time noisy retrieval hijacks an
        ordinary coding task.
      </p>

      <ul className="ev-rows">
        <li>
          <span className="ev-key">prompt pollution</span>
          <span className="ev-val">
            always-on memory injects unrelated facts into simple coding turns,
            pushing instructions and tool output out of focus.
          </span>
        </li>
        <li>
          <span className="ev-key">stale rules</span>
          <span className="ev-val">
            unbounded markdown files and pasted blobs accumulate outdated
            decisions until agents act on superseded constraints.
          </span>
        </li>
        <li>
          <span className="ev-key">harness lock-in</span>
          <span className="ev-val">
            switching between Codex, Claude Code, and Cursor resets context
            whenever memory lives inside one vendor chat window.
          </span>
        </li>
        <li>
          <span className="ev-key">hidden cloud state</span>
          <span className="ev-val">
            hosted memory APIs copy project context off disk and hide why a wrong
            fact entered the prompt.
          </span>
        </li>
      </ul>

      <p className="ev-note">
        Pulse keeps memory local, bounded, and silent unless a past decision
        actually applies to the current question.
      </p>
    </section>
  );
}
