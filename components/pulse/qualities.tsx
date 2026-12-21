import { ScrambleText } from "@/components/scramble-text";

export function TwoQualities() {
  return (
    <section className="evidence" id="qualities">
      <h2 className="section-label">
        <ScrambleText text="// two operational guarantees" />
      </h2>

      <p className="install-lede">
        Bad agent memory wastes tokens and pollutes unrelated prompts. Pulse
        optimizes for two properties engineers notice on day one.
      </p>

      <div className="install-cols">
        <article>
          <h3>selective silence</h3>
          <ul>
            <li>unrelated prompts receive zero injected memory</li>
            <li>weak matches drop below threshold and stay out of context</li>
            <li>personal notes stay separate from project decisions</li>
            <li>compact retrieval fits inside a tight prompt budget</li>
          </ul>
        </article>

        <article>
          <h3>inspectable local continuity</h3>
          <ul>
            <li>one local vault shared across Codex, Claude Code, Cursor, and OpenCode</li>
            <li>decisions and constraints carry over without re-explaining the repo</li>
            <li>explicit <code>pulse_memory</code> writes with durable receipts</li>
            <li>fail-open runtime: memory errors never block your coding session</li>
          </ul>
        </article>
      </div>

      <p className="ev-note">
        Inspect or erase everything locally with <code>pulse home</code> and{" "}
        <code>pulse wipe</code>. Measured scores live on{" "}
        <a href="/bench">zbs.gg/bench</a>.
      </p>
    </section>
  );
}
