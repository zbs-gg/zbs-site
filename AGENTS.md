# zbs-site — agent rules

Сайт zbs.gg — публичный дом **ZBS GG LLC** (Delaware, USA) и продуктов Pulse / Atlas / ZBS Eye / ZBS Researcher / ZBS Index / Cartographer / Emo.Bench. Next.js 15 + React 19: 9-сценный движок точечной анимации на `/` и открытая клиентская песочница Pulse + Atlas на `/app`. Плюс `/preview` — публичная install-страница Pulse MCP (дистрибуция).

## Verify

ОДНА команда — единственный гейт «сделано/не сделано» для любого агент-лупа:

```bash
npm run verify
```

Внутри: `tsc --noEmit` + `node scripts/check-preview-copy.mjs`
(копи-инвариант install-строки `claude mcp add pulse …` на /preview) +
`next build`. Exit 0 = деплоябельно; не-ноль = вывод фейла — дельта-спека
следующей итерации. Прогон пишет JSONL-строку в `~/.claude/verify-log.jsonl`.

## Layout

```text
app/         — App Router: page.tsx (9-сценная главная + #founder), app/ (/app sandbox), pulse/, eye/, cartographer/, preview/, bench/, dev/
components/  — home/ (dot-story-stage + HUD + lazy dev panel), sandbox/, site/ (SiteHeader/SiteFooter), pulse/, eye/
lib/         — dot-engine/ (физика точек + video sampler), sandbox/ (Pulse+Atlas scorer + storage), site-meta.ts
scripts/     — check-preview-copy.mjs + test-sandbox-scorer.mjs
public/      — media/elle-hero.mp4, media/elle-hero-poster.webp, logos/*.svg
archive/     — zip старой версии сайта — не трогать
```

## Canon

Гарден-имена: «Элли» не склоняется, женский род. Pulse / Heart / Atlas /
Garden — с большой буквы, без переводов. Тон публичных поверхностей:
«покажи, не продавай» — живое демо вместо обещаний.
Полный канон: `Garden/docs/canon.md` (создаётся; этот указатель — вперёд).

## Don't

- Публичная поверхность: никаких личных данных, имён клиентов, внутренних путей.
- Install-копи на `/preview` менять только вместе с `check-preview-copy.mjs` (это продуктовый инвариант, не текст).
- ESLint в репо нет — не добавлять «заодно» (additive-правило).
- Никакого auto-merge: PR ждёт человека, даже при зелёном verify.
- Prosha (ChatGPT Pro) — только webchat через `check-with-pro`, API-вызовы Pro не создавать.
