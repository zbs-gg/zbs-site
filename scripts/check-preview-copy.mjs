import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = dirname(fileURLToPath(new URL("../package.json", import.meta.url)));
const gitignore = readFileSync(join(root, ".gitignore"), "utf8");
const siteMeta = readFileSync(join(root, "lib/site-meta.ts"), "utf8");
const siteHeader = readFileSync(join(root, "components/site/site-header.tsx"), "utf8");
const siteFooter = readFileSync(join(root, "components/site/site-footer.tsx"), "utf8");
const homePage = readFileSync(join(root, "app/page.tsx"), "utf8");
const layout = readFileSync(join(root, "app/layout.tsx"), "utf8");
const scenes = readFileSync(join(root, "lib/dot-engine/scenes.ts"), "utf8");
const llmsTxt = readFileSync(join(root, "public/llms.txt"), "utf8");

assert.match(siteMeta, /ZBS GG LLC/, "siteMeta must specify ZBS GG LLC");
assert.match(siteMeta, /Nikita Shilov/, "siteMeta must specify founder Nikita Shilov");
assert.match(siteMeta, /linkedin\.com\/in\/nikshilov/, "siteMeta must include LinkedIn URL");
assert.match(siteFooter, /SITE_META\.legalName/, "footer must render legalName");
assert.doesNotMatch(gitignore, /public\/hero-bg-\*\.mp4/, "background videos must be committed public assets");

assert.ok(!existsSync(join(root, "public/lab.html")), "retired public/lab.html must stay removed");
assert.ok(existsSync(join(root, "public/media/core-hero.mp4")), "missing public/media/core-hero.mp4");
assert.ok(existsSync(join(root, "public/media/core-hero-poster.webp")), "missing public/media/core-hero-poster.webp");

for (const logo of [
  "youtube", "reddit", "x", "telegram", "instagram", "tiktok",
  "meta", "github", "stackoverflow", "google", "threads", "internet",
]) {
  assert.ok(existsSync(join(root, "public/logos", `${logo}.svg`)), `missing public/logos/${logo}.svg`);
}

for (const [label, txt] of [
  ["site-meta", siteMeta],
  ["site-header", siteHeader],
  ["site-footer", siteFooter],
  ["home-page", homePage],
  ["layout", layout],
  ["scenes", scenes],
  ["llms.txt", llmsTxt],
]) {
  assert.doesNotMatch(txt, /\bpulse\b/i, `Retired product "Pulse" found in ${label}`);
  assert.doesNotMatch(txt, /\bcartographer\b/i, `Retired product "Cartographer" found in ${label}`);
  assert.doesNotMatch(txt, /emo[-.]bench|pulse-paper|elle-hero|Independent research lab/i, `Stale legacy reference found in ${label}`);
  assert.doesNotMatch(txt, /\belle\b/i, `Private reference "Elle" found in ${label}`);
  assert.doesNotMatch(txt, /\bconsulting\b/i, `Forbidden word "Consulting" found in ${label}`);
  assert.doesNotMatch(txt, /zaebis|заебись/i, `Forbidden profanity found in ${label}`);
}

assert.match(llmsTxt, /github\.com\/zbs-gg\/eye/, "llms.txt must link to zbs-gg/eye");
assert.match(llmsTxt, /github\.com\/zbs-gg\/zbs-researcher/, "llms.txt must link to zbs-gg/zbs-researcher");
assert.match(llmsTxt, /index\.zbs\.gg/, "llms.txt must link to index.zbs.gg");

console.log("storefront copy and compliance checks passed");
