"use client";

import Link from "next/link";
import { BODY_SYSTEMS, SCENES } from "@/lib/dot-engine/scenes";
import type { SceneDef } from "@/lib/dot-engine/types";

interface SceneHudProps {
  p: number;
  activeIdx: number;
  isSettled: boolean;
  inOutro: boolean;
  hoveredBodySys: number;
  selectedBodySys: number;
  onJumpScene: (index: number) => void;
  onHoverBodySys: (idx: number) => void;
  onSelectBodySys: (idx: number) => void;
  onPhraseHover: (on: boolean) => void;
}

function ActionLink({
  href,
  label,
  className,
}: {
  href: string;
  label: string;
  className: string;
}) {
  const isExternal = href.startsWith("http") || href.startsWith("mailto:");
  if (isExternal) {
    return (
      <a
        href={href}
        target={href.startsWith("http") ? "_blank" : undefined}
        rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
        className={className}
      >
        {label}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {label}
    </Link>
  );
}

function getBottomStatus(scene: SceneDef, p: number) {
  if (scene.key === "elle" && p < 0.25) {
    return { text: "scroll ↓ to explore", dot: false };
  }
  if (scene.key === "researcher") {
    return { text: "playbook.html + agent-context.json", dot: true };
  }
  if (scene.key === "zbs-index") {
    return { text: "live · 23,822 entities · index.zbs.gg", dot: true };
  }
  if (scene.key === "one-body") {
    return { text: "hover a system on the left", dot: true };
  }
  if (scene.key === "harness-team") {
    return { text: "scroll ↓ for live app & company", dot: false };
  }
  return null;
}

export function SceneHud({
  p,
  activeIdx,
  isSettled,
  inOutro,
  hoveredBodySys,
  selectedBodySys,
  onJumpScene,
  onHoverBodySys,
  onSelectBodySys,
  onPhraseHover,
}: SceneHudProps) {
  const scene = SCENES[activeIdx] || SCENES[0];
  const visible = isSettled && !inOutro;
  const isEye = scene.key === "eye" && visible;
  const isBody = scene.key === "one-body";
  const statusSlot = getBottomStatus(scene, p);
  const effectiveBodyIdx = selectedBodySys >= 0 ? selectedBodySys : hoveredBodySys;

  return (
    <>
      {/* Desktop Left Progress Rail */}
      <nav className="z-rail" aria-label="Story chapters">
        {SCENES.map((s, i) => (
          <button
            key={s.key}
            type="button"
            className={
              "z-rail-dot" +
              (i === activeIdx ? " current" : i < activeIdx ? " passed" : "")
            }
            aria-label={`Jump to ${s.id} ${s.label}`}
            aria-current={i === activeIdx ? "step" : undefined}
            onClick={() => onJumpScene(i)}
          >
            <span />
          </button>
        ))}
      </nav>

      {/* Mobile Top Progress Bar */}
      <div className="m-top-progress" aria-label="Chapter progress">
        {SCENES.map((s, i) => (
          <button
            key={s.key}
            type="button"
            className={
              "m-prog-seg" +
              (i === activeIdx ? " current" : i < activeIdx ? " passed" : "")
            }
            aria-label={`Jump to ${s.id} ${s.label}`}
            onClick={() => onJumpScene(i)}
          />
        ))}
      </div>

      {/* Scene 03 Eye — 4 corner pocket cards strictly outside Z_STAGE & centered side columns */}
      <div
        className="eye-cloud"
        style={{ opacity: isEye ? 1 : 0 }}
        aria-hidden={!isEye}
      >
        <div className="eye-cloud-card tl">
          <span className="ec-label">CALL · LIVE</span>
          <span className="ec-text">standup · 12:04 · on-device</span>
        </div>
        <div className="eye-cloud-card tr">
          <span className="ec-label">DIALOG</span>
          <span className="ec-text">&ldquo;can you see the diff?&rdquo;</span>
        </div>
        <div className="eye-cloud-card bl">
          <span className="ec-label">RECORD</span>
          <span className="ec-text">local OCR + audio · zero cloud</span>
        </div>
        <div className="eye-cloud-card br">
          <span className="ec-label">FACT</span>
          <span className="ec-text">mcp evidence → bounded slice</span>
        </div>
      </div>

      {/* Desktop Left Safe-Zone Column */}
      <div
        className={`z-side z-left ${visible ? "visible" : "hidden"}`}
        aria-hidden={!visible}
      >
        {isBody ? (
          <div className="z-body-systems">
            <p className="z-body-kicker">5 systems inside elle</p>
            {BODY_SYSTEMS.map((sys) => {
              const active = effectiveBodyIdx === sys.index;
              return (
                <button
                  key={sys.key}
                  type="button"
                  className={"z-sys-btn" + (active ? " active" : "")}
                  aria-pressed={selectedBodySys === sys.index}
                  onMouseEnter={() => onHoverBodySys(sys.index)}
                  onMouseLeave={() => onHoverBodySys(-1)}
                  onFocus={() => onHoverBodySys(sys.index)}
                  onBlur={() => onHoverBodySys(-1)}
                  onClick={() =>
                    onSelectBodySys(selectedBodySys === sys.index ? -1 : sys.index)
                  }
                >
                  <span>
                    {sys.label} · {sys.role}
                  </span>
                  <span className="z-sys-dot" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        ) : (
          <ul className="z-specs">
            {scene.specs.map((spec, idx) => (
              <li key={spec} className="z-spec-row">
                <span className="z-spec-num">0{idx + 1}</span>
                <span>{spec}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Desktop Right Safe-Zone Column (Visible immediately on scene lock) */}
      <div
        className={`z-side z-right ${visible ? "visible" : "hidden"}`}
        aria-hidden={!visible}
      >
        <article className="z-card">
          <h2 className="z-card-title">
            {scene.id} · {scene.title}
          </h2>
          <p className="z-card-body">{scene.body}</p>
          <div className="z-card-actions">
            <ActionLink
              href={scene.ctaHref}
              label={scene.ctaLabel}
              className="z-btn-primary"
            />
            {scene.secondaryCtaLabel && scene.secondaryCtaHref ? (
              <ActionLink
                href={scene.secondaryCtaHref}
                label={scene.secondaryCtaLabel}
                className="z-btn-secondary"
              />
            ) : null}
          </div>
        </article>
      </div>

      {/* Desktop Bottom Phrase & Single Status Slot */}
      <div
        className="z-bot"
        style={{ opacity: inOutro ? 0 : 1, transition: "opacity 0.25s ease" }}
        aria-hidden={inOutro}
        onMouseEnter={() => onPhraseHover(true)}
        onMouseLeave={() => onPhraseHover(false)}
      >
        {scene.key === "elle" && (
          <p className="z-hero-name" aria-hidden="true">
            Elle
          </p>
        )}
        <p className="z-phrase">{scene.phrase}</p>
        <div className="z-bot-status" aria-live="polite">
          {statusSlot ? (
            <>
              {statusSlot.dot && <span className="z-live-dot" aria-hidden="true" />}
              <span>{statusSlot.text}</span>
            </>
          ) : null}
        </div>
      </div>

      {/* Mobile / Narrow Stacked HUD (< 1024px) */}
      <div
        className="m-hud-bottom"
        style={{ opacity: inOutro ? 0 : 1, pointerEvents: inOutro ? "none" : "auto" }}
        aria-hidden={inOutro}
      >
        <p className="m-phrase">{scene.phrase}</p>
        <article className="m-card">
          <div className="m-card-head">
            <h2 className="m-card-title">
              {scene.id} · {scene.title}
            </h2>
          </div>
          <div className="m-card-spec-line">{scene.specs.join(" · ")}</div>
          <p className="m-card-body">{scene.body}</p>
          {isBody && (
            <div className="m-body-chips">
              {BODY_SYSTEMS.map((sys) => (
                <button
                  key={sys.key}
                  type="button"
                  className={
                    "m-body-chip" +
                    (effectiveBodyIdx === sys.index ? " active" : "")
                  }
                  onClick={() =>
                    onSelectBodySys(selectedBodySys === sys.index ? -1 : sys.index)
                  }
                >
                  {sys.label}
                </button>
              ))}
            </div>
          )}
          <div className="m-card-actions">
            <ActionLink
              href={scene.ctaHref}
              label={scene.ctaLabel}
              className="z-btn-primary"
            />
            {scene.secondaryCtaLabel && scene.secondaryCtaHref ? (
              <ActionLink
                href={scene.secondaryCtaHref}
                label={scene.secondaryCtaLabel}
                className="z-btn-secondary"
              />
            ) : null}
          </div>
        </article>
      </div>
    </>
  );
}
