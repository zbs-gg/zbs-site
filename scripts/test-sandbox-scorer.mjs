import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(new URL("../package.json", import.meta.url)));

// Load TypeScript files with lightweight TS transpilation using TypeScript compiler API
import ts from "typescript";

function loadTsModule(relPath) {
  const fullPath = path.join(root, relPath);
  const src = fs.readFileSync(fullPath, "utf8");
  const transpiled = ts.transpileModule(src, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  }).outputText;

  const mod = { exports: {} };
  const customRequire = (spec) => {
    if (spec.startsWith(".")) {
      const target = path.resolve(path.dirname(fullPath), spec + ".ts");
      return loadTsModule(path.relative(root, target));
    }
    throw new Error(`Unexpected import ${spec}`);
  };
  const fn = new Function("exports", "require", "module", transpiled);
  fn(mod.exports, customRequire, mod);
  return mod.exports;
}

const seedMod = loadTsModule("lib/sandbox/seed.ts");
const scorerMod = loadTsModule("lib/sandbox/scorer.ts");
const storageMod = loadTsModule("lib/sandbox/storage.ts");

test("same query produces distinct #1 memories across focused, drained, deadline", () => {
  const store = seedMod.createSeedStore();
  const query = seedMod.PRESET_QUERIES[0].text; // Checkout API v2 live traffic

  const focusedTop = scorerMod.rankMemories({
    memories: store.memories,
    query,
    activeState: "focused",
    anchorAwareDecay: true,
  })[0].memory.id;

  const drainedTop = scorerMod.rankMemories({
    memories: store.memories,
    query,
    activeState: "drained",
    anchorAwareDecay: true,
  })[0].memory.id;

  const deadlineTop = scorerMod.rankMemories({
    memories: store.memories,
    query,
    activeState: "deadline",
    anchorAwareDecay: true,
  })[0].memory.id;

  assert.equal(focusedTop, "mem-03");
  assert.equal(drainedTop, "mem-05");
  assert.equal(deadlineTop, "mem-01");
});

test("anchor-aware decay preserves 148-day anchor vs standard decay", () => {
  const store = seedMod.createSeedStore();
  const anchorMem = store.memories.find((m) => m.id === "mem-01");
  const withAnchor = scorerMod.scoreMemory(anchorMem, "", "deadline", true);
  const withoutAnchor = scorerMod.scoreMemory(anchorMem, "", "deadline", false);

  assert.equal(withAnchor.decay, 0.93); // exp(-0.0005*148) = 0.9287 >= 0.85
  assert.ok(withoutAnchor.decay < 0.5);
  assert.ok(withAnchor.finalScore > withoutAnchor.finalScore * 1.8);
});

test("no NaN or Infinity scores on empty query or zero-length memory list", () => {
  const store = seedMod.createSeedStore();
  const ranked = scorerMod.rankMemories({
    memories: store.memories,
    query: "",
    activeState: "focused",
    anchorAwareDecay: true,
  });
  assert.equal(ranked.length, store.memories.length);
  for (const r of ranked) {
    assert.ok(Number.isFinite(r.score));
    assert.ok(Number.isFinite(r.breakdown.decay));
  }

  const emptyRanked = scorerMod.rankMemories({
    memories: [],
    query: "anything",
    activeState: "drained",
    anchorAwareDecay: true,
  });
  assert.equal(emptyRanked.length, 0);
});

test("H9 recovery quarantines corrupt localStorage payload and restores seed", () => {
  const memMap = new Map();
  memMap.set(storageMod.SANDBOX_STORAGE_KEY, "{broken json!!!");
  const fakeStorage = {
    getItem: (k) => (memMap.has(k) ? memMap.get(k) : null),
    setItem: (k, v) => memMap.set(k, String(v)),
    removeItem: (k) => memMap.delete(k),
  };

  const res = storageMod.loadSandboxStore(fakeStorage);
  assert.equal(res.corruptRaw, "{broken json!!!");
  assert.equal(res.storageAvailable, true);
  assert.equal(res.store.memories.length, 6);
  assert.equal(memMap.get(storageMod.SANDBOX_BACKUP_KEY), "{broken json!!!");
});
