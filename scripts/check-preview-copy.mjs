import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = dirname(fileURLToPath(new URL("../package.json", import.meta.url)));
const gitignore = readFileSync(join(root, ".gitignore"), "utf8");
const page = readFileSync(join(root, "app/preview/page.tsx"), "utf8");
const landing = readFileSync(join(root, "app/page.tsx"), "utf8");
const bench = readFileSync(join(root, "app/bench/page.tsx"), "utf8");
const appPage = readFileSync(join(root, "app/app/page.tsx"), "utf8");
const sandboxSeed = readFileSync(join(root, "lib/sandbox/seed.ts"), "utf8");
const sandboxWorkspace = readFileSync(join(root, "components/sandbox/sandbox-workspace.tsx"), "utf8");
const siteMeta = readFileSync(join(root, "lib/site-meta.ts"), "utf8");
const siteFooter = readFileSync(join(root, "components/site/site-footer.tsx"), "utf8");
const asciiBg = readFileSync(join(root, "components/ascii-bg.tsx"), "utf8");

function appearsBefore(earlier, later) {
  const a = page.indexOf(earlier);
  const b = page.indexOf(later);
  assert.notEqual(a, -1, `missing ${earlier}`);
  assert.notEqual(b, -1, `missing ${later}`);
  assert.ok(a < b, `${earlier} should appear before ${later}`);
}

// The product path is Pulse Local Preview; Safe Mode is the fallback, below it.
appearsBefore("npx @zbs-gg/pulse@preview init claude-code", "claude mcp add pulse");

for (const required of [
  "https://github.com/zbs-gg/pulse",
  "npm view @zbs-gg/pulse dist-tags",
  "0.6.4",
  "pulse doctor",
  "pulse demo",
  "pulse demo --clean",
  "SIMULATED corpus",
  "drained, restored, angry",
  "state x1.15",
  "fallback, not the product",
  "Ask me for confirmation",
  "claude mcp remove pulse",
  "rm -rf ~/.pulse/standalone",
  "raw transcript capture is off by default",
  "/pulse-demo.mp4",
]) {
  assert.match(page, new RegExp(required.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")), `missing ${required}`);
}

for (const forbidden of [
  /Claude never forgets/i,
  /production ready/i,
  /Pulse Cloud ready/i,
  /ChatGPT Store ready/i,
  /Lite Pulse/i,
  /\bDetected\b/,
  /\bImported\b/,
  // No bench numbers on the install page — they live on /bench, full engine only.
  /R@3|LongMemEval|LoCoMo/,
  // The fallback must never be sold as the whole product.
  /install — the whole thing/i,
]) {
  assert.doesNotMatch(page, forbidden, `forbidden claim ${forbidden}`);
}

// Landing & /app: no feature claims without a backing surface, no forbidden claims.
for (const [label, src] of [
  ["landing", landing],
  ["app", appPage],
  ["sandboxWorkspace", sandboxWorkspace],
]) {
  for (const forbidden of [
    /hosted Elle/i,
    /Claude never forgets/i,
    /production ready/i,
    /Pulse Cloud ready/i,
    /ChatGPT Store ready/i,
    /Lite Pulse/i,
  ]) {
    assert.doesNotMatch(src, forbidden, `forbidden ${label} claim ${forbidden}`);
  }
}

assert.match(sandboxSeed, /SIMULATED DEMO CORPUS/, "sandbox seed must label simulated demo corpus");
assert.doesNotMatch(gitignore, /public\/hero-bg-\*\.mp4/, "background videos must be committed public assets");
assert.doesNotMatch(asciiBg, /localHosts|preferFallback/, "background video must be the primary public background, fallback only handles load errors");

for (const [name, source] of [
  ["preview", page],
  ["bench", bench],
]) {
  assert.match(
    source,
    /src="\/hero-bg-[12]\.mp4"[\s\S]*fallbackSrc="\/pulse-demo\.mp4"/,
    `${name} background must have deployed pulse-demo fallback`,
  );
}

for (const required of [
  "Pulse Factual Bench",
  "38 gold probes",
  "8 host-extracted docs",
  "21.1%",
  "23.7%",
  "no significant difference",
]) {
  assert.match(bench, new RegExp(required.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")), `missing /bench FFB result ${required}`);
}

// Compliance & media gates
assert.match(siteMeta, /ZBS GG LLC/, "siteMeta must specify ZBS GG LLC");
assert.match(siteMeta, /Nikita Shilov/, "siteMeta must specify founder Nikita Shilov");
assert.match(siteMeta, /linkedin\.com\/in\/nikshilov/, "siteMeta must include LinkedIn URL");
assert.match(siteFooter, /SITE_META\.legalName/, "footer must render legalName");

function walkFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) out.push(...walkFiles(full));
    else if (/\.(ts|tsx|js|mjs|css|html)$/.test(entry)) out.push(full);
  }
  return out;
}

for (const folder of ["app", "components", "lib"]) {
  for (const f of walkFiles(join(root, folder))) {
    const txt = readFileSync(f, "utf8");
    assert.doesNotMatch(txt, /\bconsulting\b/i, `Forbidden word "Consulting" found in ${f}`);
    assert.doesNotMatch(txt, /zaebis|заебись/i, `Forbidden profanity found in ${f}`);
    assert.doesNotMatch(txt, /data:video\/mp4;base64/i, `Forbidden inline base64 video found in ${f}`);
  }
}

const labHtml = readFileSync(join(root, "public/lab.html"), "utf8");
assert.doesNotMatch(labHtml, /\bconsulting\b/i, 'Forbidden word "Consulting" found in public/lab.html');

assert.ok(existsSync(join(root, "public/media/elle-hero.mp4")), "missing public/media/elle-hero.mp4");
assert.ok(existsSync(join(root, "public/media/elle-hero-poster.webp")), "missing public/media/elle-hero-poster.webp");

for (const logo of [
  "youtube", "reddit", "x", "telegram", "instagram", "tiktok",
  "meta", "github", "stackoverflow", "google", "threads", "internet",
]) {
  assert.ok(existsSync(join(root, "public/logos", `${logo}.svg`)), `missing public/logos/${logo}.svg`);
}

console.log("preview copy and compliance checks passed");
