"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SiteHeader } from "@/components/site/site-header";
import { loadEngineConfig } from "@/lib/dot-engine/config";
import { DotEngine } from "@/lib/dot-engine/renderer";
import { SCENES } from "@/lib/dot-engine/scenes";
import type { EngineConfig, SamplerState } from "@/lib/dot-engine/types";
import { DevPanelLoader } from "./dev-panel-loader";
import { SceneHud } from "./scene-hud";

export function DotStoryStage() {
  const trackRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const engineRef = useRef<DotEngine | null>(null);

  const [config, setConfig] = useState<EngineConfig>(() => loadEngineConfig());
  const [p, setP] = useState(0);
  const [inOutro, setInOutro] = useState(false);
  const [samplerState, setSamplerState] = useState<SamplerState>("BOOT_POSTER");
  const [hoveredBodySys, setHoveredBodySys] = useState(-1);
  const [selectedBodySys, setSelectedBodySys] = useState(-1);

  const computeScrollProgress = useCallback(() => {
    const track = trackRef.current;
    if (!track) return 0;
    const rect = track.getBoundingClientRect();
    const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
    const raw = (-rect.top / maxScroll) * (SCENES.length - 1);
    return Math.max(0, Math.min(SCENES.length - 1, raw));
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const initialCfg = loadEngineConfig();
    setConfig(initialCfg);

    const engine = new DotEngine({
      canvas,
      video: videoRef.current,
      config: initialCfg,
      reducedMotion: reduced,
      onSamplerState: (st) => setSamplerState(st),
    });
    engineRef.current = engine;

    const initialP = computeScrollProgress();
    engine.setScrollProgress(initialP);
    setP(initialP);
    if (trackRef.current) {
      setInOutro(trackRef.current.getBoundingClientRect().bottom <= window.innerHeight * 0.5);
    }

    const onScroll = () => {
      const nextP = computeScrollProgress();
      engine.setScrollProgress(nextP);
      setP(nextP);
      if (trackRef.current) {
        setInOutro(trackRef.current.getBoundingClientRect().bottom <= window.innerHeight * 0.5);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      engine.destroy();
      engineRef.current = null;
    };
  }, [computeScrollProgress]);

  useEffect(() => {
    engineRef.current?.setBodySystemFocus(hoveredBodySys, selectedBodySys);
  }, [hoveredBodySys, selectedBodySys]);

  const handleConfigChange = useCallback((next: EngineConfig) => {
    setConfig(next);
    engineRef.current?.updateConfig(next);
  }, []);

  const handleJumpScene = useCallback((index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const trackTop = track.getBoundingClientRect().top + window.scrollY;
    const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
    const targetY = trackTop + (index / (SCENES.length - 1)) * maxScroll;
    window.scrollTo({ top: Math.round(targetY), behavior: "smooth" });
  }, []);

  const si = Math.min(SCENES.length - 1, Math.round(p));
  const distFromSnap = Math.abs(p - si);
  const isSettled = distFromSnap <= 0.24;
  const activeScene = SCENES[si] || SCENES[0];

  return (
    <>
      <SiteHeader
        variant="overlay"
        sceneIdx={inOutro ? "COMPANY" : activeScene.id}
        sceneTotal={String(SCENES.length).padStart(2, "0")}
        sceneLabel={inOutro ? "Live App & Company" : activeScene.label}
        showScrollHint={!inOutro && p < 0.2}
      />

      <section
        ref={trackRef}
        className="dot-story-track"
        aria-label="ZBS GG local agent tools overview"
      >
        <div className="dot-sticky">
          <canvas ref={canvasRef} className="dot-canvas" />

          {/* Invisible 2x2px video inside sticky viewport so browsers keep decoding */}
          <video
            ref={videoRef}
            className="dot-video-source"
            src="/media/elle-hero.mp4"
            poster="/media/elle-hero-poster.webp"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-hidden="true"
          />

          {samplerState === "AUTOPLAY_BLOCKED" && p < 1.2 && (
            <button
              type="button"
              className="dot-video-wake"
              onClick={() => engineRef.current?.wakeVideo()}
            >
              ▶ Tap to start preview
            </button>
          )}

          <SceneHud
            p={p}
            activeIdx={si}
            isSettled={isSettled}
            inOutro={inOutro}
            hoveredBodySys={hoveredBodySys}
            selectedBodySys={selectedBodySys}
            onJumpScene={handleJumpScene}
            onHoverBodySys={setHoveredBodySys}
            onSelectBodySys={setSelectedBodySys}
            onPhraseHover={(on) => engineRef.current?.setPhraseHover(on)}
          />
        </div>
      </section>

      <DevPanelLoader config={config} onChange={handleConfigChange} />
    </>
  );
}
