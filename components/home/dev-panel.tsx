"use client";

import { useState } from "react";
import {
  DEFAULT_ENGINE_CONFIG,
  DEV_SLIDER_GROUPS,
  saveEngineConfig,
} from "@/lib/dot-engine/config";
import type { CharsetMode, EngineConfig } from "@/lib/dot-engine/types";

interface DevPanelProps {
  config: EngineConfig;
  onChange: (next: EngineConfig) => void;
  onClose: () => void;
}

export default function DevPanel({ config, onChange, onClose }: DevPanelProps) {
  const [copied, setCopied] = useState(false);

  const updateField = <K extends keyof EngineConfig>(
    key: K,
    val: EngineConfig[K],
  ) => {
    const next = { ...config, [key]: val };
    saveEngineConfig(next);
    onChange(next);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(config, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleReset = () => {
    const next = { ...DEFAULT_ENGINE_CONFIG };
    saveEngineConfig(next);
    onChange(next);
  };

  return (
    <aside className="dev-panel" role="dialog" aria-label="Dot Engine Settings">
      <div className="dev-panel-head">
        <span>ENGINE TUNING (?dev=1)</span>
        <div className="dev-panel-actions">
          <button type="button" onClick={handleCopy}>
            {copied ? "copied" : "copy json"}
          </button>
          <button type="button" onClick={handleReset}>
            reset
          </button>
          <button type="button" onClick={onClose} aria-label="Close settings">
            esc
          </button>
        </div>
      </div>

      <div className="dev-panel-body">
        <div>
          <div className="dev-group-title">CHARSET</div>
          <div className="dev-row">
            <span>glyphs</span>
            <select
              value={config.charset}
              onChange={(e) =>
                updateField("charset", e.target.value as CharsetMode)
              }
              style={{
                background: "#121212",
                color: "#f5f5f5",
                border: "1px solid rgba(245,245,245,0.22)",
                fontFamily: "var(--mono)",
                fontSize: "11px",
                padding: "4px 6px",
                borderRadius: "4px",
              }}
            >
              <option value="ascii">ascii</option>
              <option value="katakana">katakana</option>
              <option value="blocks">blocks</option>
              <option value="braille">braille</option>
            </select>
            <span>{config.charset}</span>
          </div>
        </div>

        {DEV_SLIDER_GROUPS.map((group) => (
          <div key={group.title}>
            <div className="dev-group-title">{group.title}</div>
            {group.items.map((spec) => {
              const val = config[spec.key];
              return (
                <label key={spec.key} className="dev-row">
                  <span>{spec.label}</span>
                  <input
                    type="range"
                    min={spec.min}
                    max={spec.max}
                    step={spec.step}
                    value={val}
                    onChange={(e) =>
                      updateField(spec.key, Number(e.target.value))
                    }
                  />
                  <span>{Number(val).toFixed(spec.step < 1 ? 2 : 0)}</span>
                </label>
              );
            })}
          </div>
        ))}
      </div>
    </aside>
  );
}
