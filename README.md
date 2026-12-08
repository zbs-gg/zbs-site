# zbs.gg

Next.js 15 + React 19 site and interactive web product surface for **ZBS GG LLC** (Delaware, USA) — building local-first state-aware memory and multimodal continuity software for AI agents (Pulse, Atlas, ZBS Eye, ZBS Researcher, ZBS Index, Harness Doctor, Cartographer, and Emo.Bench).

---

## Stack

- **Next.js 15** App Router (TS, React 19)
- Custom **2D Canvas dot-morphing particle engine** (`lib/dot-engine/*`) sampling H.264 video (`public/media/elle-hero.mp4`) and crisp vector shapes across 9 scroll scenes + Safe-Zone HUD
- Client-side **Pulse + Atlas Live Sandbox** (`lib/sandbox/*`) at `/app` with deterministic scoring and `localStorage` persistence
- Vanilla CSS (`app/globals.css`, `Fragment_Mono` + `Instrument_Serif`, no Tailwind)

---

## Quickstart

```bash
npm install
npm run dev          # http://localhost:3000
npm run verify       # tsc --noEmit + copy/compliance checks + next build
node --test scripts/test-sandbox-scorer.mjs
```

- `/` — 9-scene particle dot-morphing story (`Local Agent Core` -> `Pulse + Atlas` -> `ZBS Eye` -> `ZBS Researcher` -> `ZBS Index` -> `Harness Doctor` -> `Cartographer` -> `Modular Stack` -> `Harness Team`) + solid Founder (`#founder`) outro
- `/app` — **Pulse + Atlas Live Sandbox** (zero login, client-side state-aware memory scoring, Continuity Pack, Atlas open loops, bridge to `index.zbs.gg`)
- `/pulse` — Pulse engine overview + install
- `/eye` — ZBS Eye local visual context overview + install
- `/cartographer` — Cartographer epistemic person-mapping overview
- `/preview` — Pulse MCP install page (zero-config command, agent install prompt, trust boundaries, wipe path)
- `/bench` — Emo.Bench leaderboard + factual evidence
- `/dev` — internal debug route (disallowed in `robots.ts`; `?dev=1` or `Shift+D` toggles particle engine sliders on `/`)

---

## File map

```
zbs-site/
├── app/
│   ├── layout.tsx          html shell + metadata
│   ├── page.tsx            landing content (hero / evidence / declared / manifesto / projects / contact)
│   ├── dev/page.tsx        /dev — live tweak panel
│   └── globals.css         theme + layout (mono / sans, mix-blend-mode: difference)
├── components/
│   ├── ascii-effect.tsx    Efecto-port ASCII shader as `postprocessing.Effect`
│   ├── video-scene.tsx     Canvas + VideoQuad (cover-fit) + EffectComposer
│   ├── client-bg.tsx       client wrapper for SSR-disabled VideoScene
│   ├── memory-timeline.tsx interactive salience canvas (anchor-aware decay toggle)
│   └── scramble-text.tsx   text-scramble effect on hover (ASCII menu)
└── public/
    ├── elle-1.mp4          primary video (10s loop, 4k @ 24fps)
    └── elle-2.mp4          alternate
```

---

## ASCII shader — what's controllable

All exposed via `<VideoScene>` props or in `/dev`:

| Group     | Props                                                      |
|-----------|------------------------------------------------------------|
| source    | `src`, `style` (standard / dense / minimal / blocks)       |
| cell      | `cellSize`, `invert`, `colorMode`                          |
| image     | `contrastAdjust`, `brightnessAdjust`                       |
| halo      | `mouseGlowEnabled / Radius / Intensity`                    |
| vignette  | `vignetteIntensity / Radius`                               |
| CRT       | `scanlineIntensity / Count`, `aberrationStrength`          |
| noise     | `noiseIntensity / Scale / Speed`                           |
| wave      | `waveAmplitude / Frequency / Speed`                        |
| glitch    | `glitchIntensity / Frequency`                              |
| jitter    | `jitterIntensity / Speed`                                  |
| distort   | `curvature`                                                |
| frame     | `targetFPS` (0 = unlocked)                                 |
| palette   | `colorPalette` (original / green / amber / cyan / blue)    |

Default landing wiring lives in `app/page.tsx`. Any preset exported via
`/dev → Copy JSON` can be pasted directly as the `postfx` prop.

---

## Deploy

**Cloudflare Pages** (free tier, zero-config for Next.js 15):

```bash
npx wrangler pages deploy .next --project-name=zbs-gg
```

Or via the dashboard: Connect Git → framework preset Next.js → build `npm
run build` → output `.next`. Custom domain `zbs.gg` via DNS CNAME to the
pages.dev target.

**Vercel**:

```bash
npx vercel
```

Auto-detected. Custom domain `zbs.gg` → A/AAAA records to Vercel.

---

## License

MIT for code. Video assets (`public/elle-*.mp4`) are not licensed for
redistribution — replace with your own before publishing the repo.
