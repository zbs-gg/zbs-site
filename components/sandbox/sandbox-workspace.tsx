"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  buildContinuityPack,
  rankMemories,
  sortLoopsForState,
} from "@/lib/sandbox/scorer";
import {
  APP_COPY,
  createSeedStore,
  PRESET_QUERIES,
  USER_STATES,
} from "@/lib/sandbox/seed";
import {
  loadSandboxStore,
  MAX_MEMORIES,
  MAX_TEXT_CHARS,
  SANDBOX_STORAGE_KEY,
  saveSandboxStore,
  validateStoreV1,
} from "@/lib/sandbox/storage";
import type {
  AtlasOpenLoop,
  SandboxMemory,
  SandboxStoreV1,
  UserStateKey,
} from "@/lib/sandbox/types";
import { SITE_META } from "@/lib/site-meta";
import { AtlasDotMap } from "./atlas-dot-map";

const STATE_ORDER: UserStateKey[] = ["focused", "drained", "deadline"];

export function SandboxWorkspace() {
  const [store, setStore] = useState<SandboxStoreV1>(() => createSeedStore());
  const [hydrated, setHydrated] = useState(false);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [corruptRaw, setCorruptRaw] = useState<string | null>(null);

  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [packMode, setPackMode] = useState<"readable" | "json">("readable");
  const [packCopied, setPackCopied] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  // Add / Edit forms
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newAnchor, setNewAnchor] = useState(false);
  const [newDaysAgo, setNewDaysAgo] = useState(1);
  const [newFocusState, setNewFocusState] = useState<UserStateKey>("focused");
  const [addError, setAddError] = useState<string | null>(null);
  const addInputRef = useRef<HTMLInputElement>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [editDays, setEditDays] = useState(0);
  const [editError, setEditError] = useState<string | null>(null);

  // Add loop form
  const [showLoopForm, setShowLoopForm] = useState(false);
  const [newLoopTitle, setNewLoopTitle] = useState("");
  const [newLoopError, setNewLoopError] = useState<string | null>(null);

  // Undo toast
  const [undoSnapshot, setUndoSnapshot] = useState<{
    message: string;
    prev: SandboxStoreV1;
  } | null>(null);
  const undoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevRankOrderRef = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    const res = loadSandboxStore();
    setStore(res.store);
    setCorruptRaw(res.corruptRaw);
    setStorageAvailable(res.storageAvailable);
    setHydrated(true);

    const onStorage = (e: StorageEvent) => {
      if (e.key === SANDBOX_STORAGE_KEY && e.newValue) {
        try {
          const next = validateStoreV1(JSON.parse(e.newValue));
          if (next) setStore(next);
        } catch {
          // ignore cross-tab corrupt write
        }
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("storage", onStorage);
      if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    };
  }, []);

  const persist = (next: SandboxStoreV1, undoMsg?: string) => {
    if (undoMsg) {
      if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
      setUndoSnapshot({ message: undoMsg, prev: store });
      undoTimerRef.current = setTimeout(() => setUndoSnapshot(null), 6000);
    }
    setStore(next);
    const ok = saveSandboxStore(next);
    setStorageAvailable(ok);
  };

  const ranked = useMemo(() => {
    const list = rankMemories({
      memories: store.memories,
      query: store.query,
      activeState: store.activeState,
      anchorAwareDecay: store.anchorAwareDecay,
      previousOrder: prevRankOrderRef.current,
    });
    return list;
  }, [store.memories, store.query, store.activeState, store.anchorAwareDecay]);

  const sortedLoops = useMemo(
    () => sortLoopsForState(store.loops, store.activeState),
    [store.loops, store.activeState],
  );

  const continuityPack = useMemo(
    () =>
      buildContinuityPack({
        activeState: store.activeState,
        query: store.query,
        anchorAwareDecay: store.anchorAwareDecay,
        ranked,
        loops: store.loops,
      }),
    [store.activeState, store.query, store.anchorAwareDecay, ranked, store.loops],
  );

  const handleStateSwitch = (nextState: UserStateKey) => {
    const order = new Map<string, number>();
    ranked.forEach((r, idx) => order.set(r.memory.id, idx));
    prevRankOrderRef.current = order;
    persist({ ...store, activeState: nextState });
  };

  const handleQueryChange = (q: string) => {
    const order = new Map<string, number>();
    ranked.forEach((r, idx) => order.set(r.memory.id, idx));
    prevRankOrderRef.current = order;
    persist({ ...store, query: q.slice(0, MAX_TEXT_CHARS) });
  };

  const handleToggleAnchorDecay = () => {
    const order = new Map<string, number>();
    ranked.forEach((r, idx) => order.set(r.memory.id, idx));
    prevRankOrderRef.current = order;
    persist({ ...store, anchorAwareDecay: !store.anchorAwareDecay });
  };

  const handleToggleMemoryAnchor = (id: string) => {
    const order = new Map<string, number>();
    ranked.forEach((r, idx) => order.set(r.memory.id, idx));
    prevRankOrderRef.current = order;
    const memories = store.memories.map((m) =>
      m.id === id ? { ...m, anchor: !m.anchor } : m,
    );
    persist({ ...store, memories });
  };

  const handleDeleteMemory = (id: string) => {
    const memories = store.memories.filter((m) => m.id !== id);
    persist({ ...store, memories }, "Memory deleted");
  };

  const handleAddMemory = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newTitle.trim();
    const content = newContent.trim();
    if (!title && !content) {
      setAddError("Enter a short title or memory note before saving.");
      addInputRef.current?.focus();
      return;
    }
    if (store.memories.length >= MAX_MEMORIES) {
      setAddError(`Sandbox limit reached (${MAX_MEMORIES} memories).`);
      return;
    }
    setAddError(null);
    const id = `mem-user-${Date.now().toString(36)}`;
    const affinities: Record<UserStateKey, number> = {
      focused: newFocusState === "focused" ? 0.98 : 0.62,
      drained: newFocusState === "drained" ? 0.98 : 0.62,
      deadline: newFocusState === "deadline" ? 0.98 : 0.62,
    };
    const item: SandboxMemory = {
      id,
      kind: newAnchor ? "anchor" : "decision",
      sourceLabel: "SIMULATED DEMO CORPUS",
      origin: "user",
      anchor: newAnchor,
      daysAgo: Math.max(0, Math.min(3650, Math.round(newDaysAgo))),
      baseSalience: 0.94,
      title: (title || content.slice(0, 64)).slice(0, 120),
      content: (content || title).slice(0, MAX_TEXT_CHARS),
      tags: ["user-added", newFocusState, ...(newAnchor ? ["anchor"] : [])],
      stateAffinities: affinities,
      stateReasons: {
        focused:
          newFocusState === "focused"
            ? "User-added memory tagged for focused mode."
            : "User-added local sandbox memory.",
        drained:
          newFocusState === "drained"
            ? "User-added memory tagged for drained mode."
            : "User-added local sandbox memory.",
        deadline:
          newFocusState === "deadline"
            ? "User-added memory tagged for deadline triage."
            : "User-added local sandbox memory.",
      },
    };
    persist({ ...store, memories: [item, ...store.memories] });
    setHighlightedId(id);
    setNewTitle("");
    setNewContent("");
    setNewAnchor(false);
    setNewDaysAgo(1);
    setShowAddForm(false);
  };

  const startEdit = (m: SandboxMemory) => {
    setEditingId(m.id);
    setEditTitle(m.title);
    setEditContent(m.content);
    setEditDays(m.daysAgo);
    setEditError(null);
  };

  const saveEdit = (id: string) => {
    if (!editTitle.trim() || !editContent.trim()) {
      setEditError("Title and memory text cannot be empty.");
      return;
    }
    const memories = store.memories.map((m) =>
      m.id === id
        ? {
            ...m,
            title: editTitle.trim().slice(0, 120),
            content: editContent.trim().slice(0, MAX_TEXT_CHARS),
            daysAgo: Math.max(0, Math.min(3650, Math.round(editDays))),
          }
        : m,
    );
    persist({ ...store, memories });
    setEditingId(null);
    setEditError(null);
  };

  const handleToggleLoopStatus = (id: string) => {
    const loops = store.loops.map((l) =>
      l.id === id
        ? {
            ...l,
            status:
              l.status === "resolved"
                ? ("blocking" as const)
                : ("resolved" as const),
          }
        : l,
    );
    persist({ ...store, loops });
  };

  const handleAddLoop = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newLoopTitle.trim();
    if (!title) {
      setNewLoopError("Enter an open loop description.");
      return;
    }
    setNewLoopError(null);
    const nextLoop: AtlasOpenLoop = {
      id: `loop-user-${Date.now().toString(36)}`,
      sourceLabel: "SIMULATED DEMO CORPUS",
      status: "blocking",
      title: title.slice(0, 160),
      linkedMemoryIds: [],
      statePriority: { focused: 1, drained: 2, deadline: 1 },
      stateAction: {
        focused: "Handle this loop during focused deep-work execution.",
        drained: "Queue a lightweight next step or defer until rested.",
        deadline: "Resolve or explicitly defer before release cutover.",
      },
    };
    persist({ ...store, loops: [nextLoop, ...store.loops] });
    setNewLoopTitle("");
    setShowLoopForm(false);
  };

  const handleResetDemo = () => {
    const fresh = createSeedStore();
    prevRankOrderRef.current = new Map();
    persist(fresh, "Sample dataset restored");
    setConfirmReset(false);
    setHighlightedId(null);
  };

  const handleUndo = () => {
    if (!undoSnapshot) return;
    setStore(undoSnapshot.prev);
    saveSandboxStore(undoSnapshot.prev);
    setUndoSnapshot(null);
  };

  const handleCopyPack = async () => {
    const text =
      packMode === "json"
        ? JSON.stringify(continuityPack, null, 2)
        : [
            `Active state: ${continuityPack.activeState} (${USER_STATES[continuityPack.activeState].modeTag})`,
            `Query: ${continuityPack.query || "(all memories)"}`,
            `Boundary: ${continuityPack.boundary}`,
            "",
            "Top memories:",
            ...continuityPack.topMemories.map(
              (m, i) =>
                `${i + 1}. [${m.anchor ? "ANCHOR" : "EPISODE"} · ${m.daysAgo}d · score ${m.score}] ${m.title}\n   Why: ${m.whySurfaced}`,
            ),
            "",
            "Atlas open loops:",
            ...continuityPack.openLoops.map(
              (l) => `- [${l.status}] ${l.title} -> ${l.nextAction}`,
            ),
          ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setPackCopied(true);
      setTimeout(() => setPackCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownloadCorruptBackup = () => {
    if (!corruptRaw) return;
    const blob = new Blob([corruptRaw], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "zbs-sandbox-corrupt-backup.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const activeStateInfo = USER_STATES[store.activeState];
  const openLoopsCount = store.loops.filter((l) => l.status !== "resolved").length;

  return (
    <div className="sb-shell" data-hydrated={hydrated ? "1" : "0"} data-no-wipe>
      <div className="sb-topbar-meta">
        <div>
          <div className="sb-badge-line">
            <span className="z-live-dot" aria-hidden="true" />
            <span>{APP_COPY.badge}</span>
          </div>
          <h1 className="sb-h1">{APP_COPY.title}</h1>
          <p className="sb-subtitle">{APP_COPY.subtitle}</p>
        </div>

        <div className="sb-controls-top">
          <button
            type="button"
            className={"sb-toggle-btn" + (store.anchorAwareDecay ? " active" : "")}
            aria-pressed={store.anchorAwareDecay}
            onClick={handleToggleAnchorDecay}
          >
            Anchor-aware decay: {store.anchorAwareDecay ? "ON" : "OFF"}
          </button>

          {confirmReset ? (
            <div className="sb-btn-row">
              <button
                type="button"
                className="z-btn-primary"
                onClick={handleResetDemo}
              >
                Confirm reset
              </button>
              <button
                type="button"
                className="sb-ghost-btn"
                onClick={() => setConfirmReset(false)}
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="sb-ghost-btn"
              onClick={() => setConfirmReset(true)}
            >
              Reset sample data
            </button>
          )}
        </div>
      </div>

      {corruptRaw && (
        <div className="sb-banner" role="alert">
          <span>
            Saved browser state could not be parsed. We restored the sample dataset and kept a local backup of your previous data.
          </span>
          <div className="sb-banner-actions">
            <button
              type="button"
              className="sb-mini-btn"
              onClick={handleDownloadCorruptBackup}
            >
              Download raw backup
            </button>
            <button
              type="button"
              className="sb-mini-btn"
              onClick={() => setCorruptRaw(null)}
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {!storageAvailable && (
        <div className="sb-banner" role="status">
          <span>
            Browser storage is unavailable in this session. Edits remain active in memory until you close the tab.
          </span>
        </div>
      )}

      <div className="sb-grid">
        {/* Left Control Column */}
        <section className="sb-panel" aria-label="Pulse query and user state">
          <div className="sb-panel-title">
            <span>1 · Query</span>
            {store.query && (
              <button
                type="button"
                className="sb-mini-btn"
                onClick={() => handleQueryChange("")}
              >
                Clear
              </button>
            )}
          </div>

          <input
            type="text"
            className="sb-input"
            aria-label="Memory query"
            value={store.query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder="Ask across your project memories..."
          />

          <div className="sb-presets" aria-label="Preset queries">
            {PRESET_QUERIES.map((pq) => (
              <button
                key={pq.id}
                type="button"
                className={
                  "sb-chip" + (store.query === pq.text ? " active" : "")
                }
                onClick={() => handleQueryChange(pq.text)}
              >
                {pq.label}
              </button>
            ))}
          </div>

          <div className="sb-panel-title" style={{ marginTop: 6 }}>
            <span>2 · User State</span>
            <span>{activeStateInfo.modeTag}</span>
          </div>

          <div className="sb-state-list" role="radiogroup" aria-label="User state">
            {STATE_ORDER.map((key) => {
              const st = USER_STATES[key];
              const active = store.activeState === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className={"sb-state-btn" + (active ? " active" : "")}
                  onClick={() => handleStateSwitch(key)}
                >
                  <div className="sb-state-head">
                    <span>{st.label}</span>
                    <span>{st.modeTag}</span>
                  </div>
                  <div className="sb-state-desc">{st.rankingPolicy}</div>
                </button>
              );
            })}
          </div>

          <div className="sb-panel-title" style={{ marginTop: 6 }}>
            <span>3 · Memory Store</span>
            <button
              type="button"
              className="sb-mini-btn active"
              onClick={() => {
                setShowAddForm((v) => !v);
                setAddError(null);
              }}
            >
              {showAddForm ? "Close form" : "+ Add memory"}
            </button>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleAddMemory}
              style={{ display: "flex", flexDirection: "column", gap: 8 }}
            >
              <input
                ref={addInputRef}
                type="text"
                className="sb-input"
                placeholder="Memory headline (e.g. Freeze schema changes)"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
              />
              <textarea
                className="sb-textarea"
                rows={3}
                placeholder="Detail or rule..."
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
              />
              <div className="sb-btn-row" style={{ alignItems: "center" }}>
                <label
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    fontFamily: "var(--mono)",
                    fontSize: 12,
                    color: "var(--fg-dim)",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={newAnchor}
                    onChange={(e) => setNewAnchor(e.target.checked)}
                  />
                  Anchor ◆
                </label>

                <label
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    fontFamily: "var(--mono)",
                    fontSize: 12,
                    color: "var(--fg-dim)",
                  }}
                >
                  Age (d):
                  <input
                    type="number"
                    min={0}
                    max={3650}
                    value={newDaysAgo}
                    onChange={(e) => setNewDaysAgo(Number(e.target.value) || 0)}
                    className="sb-input"
                    style={{ width: 72, minHeight: 34, padding: "4px 8px" }}
                  />
                </label>

                <select
                  value={newFocusState}
                  onChange={(e) => setNewFocusState(e.target.value as UserStateKey)}
                  aria-label="Primary matching state"
                  className="sb-input"
                  style={{ width: "auto", minHeight: 34, padding: "4px 8px" }}
                >
                  <option value="focused">for: Focused</option>
                  <option value="drained">for: Drained</option>
                  <option value="deadline">for: Deadline</option>
                </select>
              </div>
              {addError && <p className="sb-error-text">{addError}</p>}
              <button type="submit" className="z-btn-primary">
                Save to local sandbox
              </button>
            </form>
          )}

          <p className="sb-mem-body" style={{ fontSize: 12 }}>
            {APP_COPY.disclaimer}
          </p>

          <div
            style={{
              borderTop: "1px solid var(--border)",
              paddingTop: 12,
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            <div className="sb-panel-title">
              <span>More ZBS Tools</span>
            </div>
            <a
              href={SITE_META.routes.indexExternal}
              target="_blank"
              rel="noopener noreferrer"
              className="z-btn-secondary"
            >
              Browse ZBS Index (Live Catalog) ↗
            </a>
            <Link href={SITE_META.routes.preview} className="z-btn-secondary">
              Install Pulse MCP locally
            </Link>
          </div>
        </section>

        {/* Right Workspace Column */}
        <div className="sb-right-col">
          <AtlasDotMap
            allMemories={store.memories}
            ranked={ranked}
            highlightedId={highlightedId}
            onSelectMemory={(id) => {
              setHighlightedId(id);
              const el = document.getElementById(`mem-card-${id}`);
              el?.scrollIntoView({ behavior: "smooth", block: "nearest" });
            }}
          />

          {/* Ranked Pulse Memories */}
          <section className="sb-panel" aria-label="Pulse ranked memories">
            <div className="sb-panel-title">
              <span>Pulse Ranked Recall · {activeStateInfo.label}</span>
              <span>
                {ranked.length} of {store.memories.length} shown
              </span>
            </div>

            {store.memories.length === 0 ? (
              <div
                style={{
                  padding: "28px 16px",
                  textAlign: "center",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                <p className="sb-mem-title">Memory store is empty</p>
                <p className="sb-mem-body">
                  Add a new local memory or restore the Checkout API v2 sample dataset.
                </p>
                <div className="sb-btn-row">
                  <button
                    type="button"
                    className="z-btn-primary"
                    onClick={() => setShowAddForm(true)}
                  >
                    + Add memory
                  </button>
                  <button
                    type="button"
                    className="z-btn-secondary"
                    onClick={handleResetDemo}
                  >
                    Restore sample dataset
                  </button>
                </div>
              </div>
            ) : ranked.length === 0 ? (
              <div
                style={{
                  padding: "24px 16px",
                  textAlign: "center",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                <p className="sb-mem-title">
                  No memories match &ldquo;{store.query}&rdquo;
                </p>
                <p className="sb-mem-body">
                  Clear the query filter to inspect all {store.memories.length} memories or save this query as a new note.
                </p>
                <div className="sb-btn-row">
                  <button
                    type="button"
                    className="z-btn-primary"
                    onClick={() => handleQueryChange("")}
                  >
                    Clear query
                  </button>
                  <button
                    type="button"
                    className="z-btn-secondary"
                    onClick={() => {
                      setNewTitle(store.query.slice(0, 80));
                      setNewContent(store.query);
                      setShowAddForm(true);
                    }}
                  >
                    + Add as memory
                  </button>
                </div>
              </div>
            ) : (
              <div className="sb-mem-list">
                {ranked.map((item) => {
                  const m = item.memory;
                  const b = item.breakdown;
                  const isTop = item.rankIndex < 3;
                  const isEditing = editingId === m.id;

                  return (
                    <article
                      key={m.id}
                      id={`mem-card-${m.id}`}
                      className={
                        "sb-mem-card" +
                        (isTop ? " top-rank" : "") +
                        (highlightedId === m.id ? " highlighted" : "")
                      }
                      onMouseEnter={() => setHighlightedId(m.id)}
                      onMouseLeave={() => setHighlightedId(null)}
                    >
                      <div className="sb-mem-top">
                        <div className="sb-mem-badges">
                          <span>
                            #{item.rankIndex + 1} · {m.anchor ? "◆ ANCHOR" : "● EPISODE"}
                          </span>
                          <span>{m.daysAgo}d ago</span>
                          {item.rankDelta !== null && item.rankDelta !== 0 && (
                            <span className="sb-rank-delta">
                              {item.rankDelta > 0
                                ? `↑ moved up ${item.rankDelta}`
                                : `↓ moved down ${Math.abs(item.rankDelta)}`}
                            </span>
                          )}
                        </div>
                        <span className="sb-score-num">
                          score {item.score.toFixed(3)}
                        </span>
                      </div>

                      {isEditing ? (
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 8,
                          }}
                        >
                          <input
                            type="text"
                            className="sb-input"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                          />
                          <textarea
                            className="sb-textarea"
                            rows={2}
                            value={editContent}
                            onChange={(e) => setEditContent(e.target.value)}
                          />
                          <label
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 8,
                              fontFamily: "var(--mono)",
                              fontSize: 12,
                              color: "var(--fg-dim)",
                            }}
                          >
                            Days ago:
                            <input
                              type="number"
                              min={0}
                              max={3650}
                              className="sb-input"
                              style={{ width: 80, minHeight: 34, padding: "4px 8px" }}
                              value={editDays}
                              onChange={(e) =>
                                setEditDays(Number(e.target.value) || 0)
                              }
                            />
                          </label>
                          {editError && <p className="sb-error-text">{editError}</p>}
                          <div className="sb-btn-row">
                            <button
                              type="button"
                              className="z-btn-primary"
                              style={{ minHeight: 36 }}
                              onClick={() => saveEdit(m.id)}
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              className="sb-mini-btn"
                              onClick={() => setEditingId(null)}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <h3 className="sb-mem-title">{m.title}</h3>
                          <p className="sb-mem-body">{m.content}</p>
                          <p className="sb-mem-reason">
                            Why surfaced: {item.reason}
                          </p>
                          <details>
                            <summary
                              style={{
                                cursor: "pointer",
                                fontFamily: "var(--mono)",
                                fontSize: 11,
                                color: "var(--fg-muted)",
                              }}
                            >
                              Score formula: {b.finalScore.toFixed(3)} = base {b.baseSalience.toFixed(2)} × lex {b.lex.toFixed(2)} × decay {b.decay.toFixed(2)} × state {b.stateMult.toFixed(2)} × anchor {b.anchorMult.toFixed(2)}
                            </summary>
                            <p
                              className="sb-mem-body"
                              style={{ fontSize: 12, marginTop: 6 }}
                            >
                              Anchor-aware decay keeps structural anchors at floor 0.85 even after {m.daysAgo} days, while regular episodes decay exponentially (<code>exp(-0.005 * days)</code>). State multiplier shifts weight from 0.55× to 1.35× based on <code>{store.activeState}</code>.
                            </p>
                          </details>
                        </>
                      )}

                      {!isEditing && (
                        <div className="sb-mem-actions">
                          <div className="sb-btn-row">
                            <button
                              type="button"
                              className={"sb-mini-btn" + (m.anchor ? " active" : "")}
                              onClick={() => handleToggleMemoryAnchor(m.id)}
                            >
                              {m.anchor ? "Anchor ◆ ON" : "Mark Anchor ◆"}
                            </button>
                            <button
                              type="button"
                              className="sb-mini-btn"
                              onClick={() => startEdit(m)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="sb-mini-btn"
                              onClick={() => handleDeleteMemory(m.id)}
                            >
                              Delete
                            </button>
                          </div>
                          <span
                            style={{
                              fontFamily: "var(--mono)",
                              fontSize: 11,
                              color: "var(--fg-muted)",
                            }}
                          >
                            {m.sourceLabel}
                          </span>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Lower Split: Continuity Pack + Atlas Open Loops */}
          <div className="sb-split-lower">
            <section className="sb-panel" aria-label="Continuity pack output">
              <div className="sb-panel-title" style={{ flexWrap: "wrap" }}>
                <span>Continuity Pack ({continuityPack.topMemories.length} · {continuityPack.openLoops.length})</span>
                <div className="sb-btn-row">
                  <button
                    type="button"
                    className={
                      "sb-mini-btn" + (packMode === "readable" ? " active" : "")
                    }
                    onClick={() => setPackMode("readable")}
                  >
                    Readable
                  </button>
                  <button
                    type="button"
                    className={
                      "sb-mini-btn" + (packMode === "json" ? " active" : "")
                    }
                    onClick={() => setPackMode("json")}
                  >
                    JSON
                  </button>
                  <button
                    type="button"
                    className="sb-mini-btn active"
                    onClick={handleCopyPack}
                  >
                    {packCopied ? "Copied" : "Copy pack"}
                  </button>
                </div>
              </div>

              {packMode === "json" ? (
                <pre className="sb-pack-pre">
                  {JSON.stringify(continuityPack, null, 2)}
                </pre>
              ) : (
                <pre className="sb-pack-pre">
                  {[
                    `STATE: ${activeStateInfo.label} (${activeStateInfo.modeTag})`,
                    `BOUNDARY: local browser sandbox, no raw transcript dump`,
                    "",
                    "INJECTED TOP MEMORIES:",
                    ...(continuityPack.topMemories.length > 0
                      ? continuityPack.topMemories.map(
                          (m, i) =>
                            `${i + 1}. ${m.title} (${m.daysAgo}d, score ${m.score.toFixed(3)})\n   -> ${m.whySurfaced}`,
                        )
                      : ["(none matched current query)"]),
                    "",
                    "CARRIED ATLAS LOOPS:",
                    ...(continuityPack.openLoops.length > 0
                      ? continuityPack.openLoops.map(
                          (l) => `- [${l.status}] ${l.title}\n  Action: ${l.nextAction}`,
                        )
                      : ["(all open loops resolved)"]),
                  ].join("\n")}
                </pre>
              )}
            </section>

            <section className="sb-panel" aria-label="Atlas open loops">
              <div className="sb-panel-title">
                <span>Atlas Open Loops ({openLoopsCount} open)</span>
                <button
                  type="button"
                  className="sb-mini-btn"
                  onClick={() => {
                    setShowLoopForm((v) => !v);
                    setNewLoopError(null);
                  }}
                >
                  {showLoopForm ? "Close" : "+ Add loop"}
                </button>
              </div>

              {showLoopForm && (
                <form
                  onSubmit={handleAddLoop}
                  style={{ display: "flex", flexDirection: "column", gap: 8 }}
                >
                  <input
                    type="text"
                    className="sb-input"
                    placeholder="Open loop to track across sessions..."
                    value={newLoopTitle}
                    onChange={(e) => setNewLoopTitle(e.target.value)}
                  />
                  {newLoopError && <p className="sb-error-text">{newLoopError}</p>}
                  <button
                    type="submit"
                    className="z-btn-primary"
                    style={{ minHeight: 38 }}
                  >
                    Add open loop
                  </button>
                </form>
              )}

              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {sortedLoops.map((loop) => {
                  const isDone = loop.status === "resolved";
                  return (
                    <div
                      key={loop.id}
                      className="sb-loop-item"
                      style={{ opacity: isDone ? 0.55 : 1 }}
                    >
                      <div className="sb-mem-top">
                        <span>
                          {isDone ? "✓ RESOLVED" : `○ ${loop.status.toUpperCase()}`}
                        </span>
                        <button
                          type="button"
                          className="sb-mini-btn"
                          onClick={() => handleToggleLoopStatus(loop.id)}
                        >
                          {isDone ? "Reopen" : "Resolve"}
                        </button>
                      </div>
                      <p className="sb-mem-title" style={{ fontSize: 14 }}>
                        {loop.title}
                      </p>
                      <p className="sb-mem-body" style={{ fontSize: 13 }}>
                        {loop.stateAction[store.activeState]}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      </div>

      {undoSnapshot && (
        <div className="sb-toast" role="status">
          <span>{undoSnapshot.message}</span>
          <button
            type="button"
            className="sb-mini-btn active"
            onClick={handleUndo}
          >
            Undo
          </button>
        </div>
      )}
    </div>
  );
}
