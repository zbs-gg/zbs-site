import { createSeedStore } from "./seed";
import type {
  AtlasOpenLoop,
  SandboxMemory,
  SandboxStoreV1,
  UserStateKey,
} from "./types";

export const SANDBOX_STORAGE_KEY = "zbs.pulse_atlas_sandbox.v1";
export const SANDBOX_BACKUP_KEY = "zbs.pulse_atlas_sandbox.corrupt_backup";
export const MAX_MEMORIES = 500;
export const MAX_TEXT_CHARS = 600;

const VALID_STATES = new Set<UserStateKey>(["focused", "drained", "deadline"]);
const VALID_KINDS = new Set(["anchor", "decision", "emotional", "stale"]);
const VALID_LOOP_STATUS = new Set([
  "blocking",
  "waiting-decision",
  "monitoring",
  "resolved",
]);

function isValidMemory(x: unknown): x is SandboxMemory {
  if (!x || typeof x !== "object") return false;
  const m = x as Record<string, unknown>;
  return (
    typeof m.id === "string" &&
    typeof m.title === "string" &&
    typeof m.content === "string" &&
    typeof m.anchor === "boolean" &&
    typeof m.daysAgo === "number" &&
    Number.isFinite(m.daysAgo) &&
    typeof m.baseSalience === "number" &&
    Number.isFinite(m.baseSalience) &&
    VALID_KINDS.has(String(m.kind)) &&
    Array.isArray(m.tags) &&
    Boolean(
      m.stateAffinities &&
        typeof m.stateAffinities === "object" &&
        typeof (m.stateAffinities as Record<string, unknown>).focused === "number" &&
        Number.isFinite((m.stateAffinities as Record<string, unknown>).focused) &&
        typeof (m.stateAffinities as Record<string, unknown>).drained === "number" &&
        Number.isFinite((m.stateAffinities as Record<string, unknown>).drained) &&
        typeof (m.stateAffinities as Record<string, unknown>).deadline === "number" &&
        Number.isFinite((m.stateAffinities as Record<string, unknown>).deadline),
    ) &&
    Boolean(m.stateReasons && typeof m.stateReasons === "object")
  );
}

function isValidLoop(x: unknown): x is AtlasOpenLoop {
  if (!x || typeof x !== "object") return false;
  const l = x as Record<string, unknown>;
  return (
    typeof l.id === "string" &&
    typeof l.title === "string" &&
    VALID_LOOP_STATUS.has(String(l.status)) &&
    Array.isArray(l.linkedMemoryIds) &&
    Boolean(l.statePriority && typeof l.statePriority === "object") &&
    Boolean(l.stateAction && typeof l.stateAction === "object")
  );
}

export function validateStoreV1(raw: unknown): SandboxStoreV1 | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  if (o.schemaVersion !== 1) return null;
  if (!VALID_STATES.has(o.activeState as UserStateKey)) return null;
  if (typeof o.query !== "string") return null;
  if (typeof o.anchorAwareDecay !== "boolean") return null;
  if (!Array.isArray(o.memories) || !o.memories.every(isValidMemory)) return null;
  if (!Array.isArray(o.loops) || !o.loops.every(isValidLoop)) return null;
  return {
    schemaVersion: 1,
    activeState: o.activeState as UserStateKey,
    query: o.query.slice(0, MAX_TEXT_CHARS),
    anchorAwareDecay: o.anchorAwareDecay,
    memories: o.memories.slice(0, MAX_MEMORIES),
    loops: o.loops.slice(0, 100),
    updatedAt: typeof o.updatedAt === "number" ? o.updatedAt : Date.now(),
  };
}

export interface LoadStoreResult {
  store: SandboxStoreV1;
  corruptRaw: string | null;
  storageAvailable: boolean;
}

export function loadSandboxStore(storage?: Storage): LoadStoreResult {
  const st =
    storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
  if (!st) {
    return { store: createSeedStore(), corruptRaw: null, storageAvailable: false };
  }

  try {
    const raw = st.getItem(SANDBOX_STORAGE_KEY);
    if (!raw) {
      const seed = createSeedStore();
      st.setItem(SANDBOX_STORAGE_KEY, JSON.stringify(seed));
      return { store: seed, corruptRaw: null, storageAvailable: true };
    }
    const parsed = JSON.parse(raw);
    const validated = validateStoreV1(parsed);
    if (!validated) {
      st.setItem(SANDBOX_BACKUP_KEY, raw);
      const seed = createSeedStore();
      st.setItem(SANDBOX_STORAGE_KEY, JSON.stringify(seed));
      return { store: seed, corruptRaw: raw, storageAvailable: true };
    }
    return { store: validated, corruptRaw: null, storageAvailable: true };
  } catch {
    try {
      const broken = st.getItem(SANDBOX_STORAGE_KEY);
      if (broken) {
        st.setItem(SANDBOX_BACKUP_KEY, broken);
        const seed = createSeedStore();
        st.setItem(SANDBOX_STORAGE_KEY, JSON.stringify(seed));
        return { store: seed, corruptRaw: broken, storageAvailable: true };
      }
    } catch {
      // ignore
    }
    return { store: createSeedStore(), corruptRaw: null, storageAvailable: false };
  }
}

export function saveSandboxStore(
  store: SandboxStoreV1,
  storage?: Storage,
): boolean {
  const st =
    storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
  if (!st) return false;
  try {
    const capped: SandboxStoreV1 = {
      ...store,
      memories: store.memories.slice(0, MAX_MEMORIES),
      updatedAt: Date.now(),
    };
    st.setItem(SANDBOX_STORAGE_KEY, JSON.stringify(capped));
    return true;
  } catch {
    return false;
  }
}
