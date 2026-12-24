---
name: bloom-ui
description: Bloom's UI rulebook for the SvelteKit frontend (web/). Load it before creating, editing or reviewing any route, component, style or canvas renderer — the big screen (/screen), the phone PWA (/play) or the admin page (/admin). Covers the BloomApi facade and its mock, tokens and colours, canvas rendering of the world, the library map, accessibility, and the verification pass.
---

# Bloom UI

Load the Svelte skills alongside this one: `svelte-core-bestpractices` (how to write Svelte 5) and `svelte-code-writer` (docs lookup + `svelte-autofixer`). This skill decides *what* to build and *from what*.

Game rules and vocabulary: `food-web-concept.md` (§3 glossary, §11 screens). Use its words in copy and code.

## Sources of truth

| What | Where |
|---|---|
| Art direction: agreed principles (territories, food, hierarchy, motion) and the candidate looks | [references/visual-style.md](references/visual-style.md) |
| The three surfaces (big screen, phone, admin): goals, layout, constraints | [references/surfaces.md](references/surfaces.md) |
| `BloomApi` facade, the mock world, data shapes | [references/api-facade.md](references/api-facade.md) |
| Accessibility rules and how to check them | [references/accessibility.md](references/accessibility.md) |
| Design system: colour roles, type, glyphs, map components, big-screen layout | `references/design-system.md` |
| Tokens (CSS custom properties, the only place with literal colours) | `web/src/lib/styles/tokens.css` |
| Token values for canvas code (read from CSS once, cached) | `web/src/lib/theme/` |
| Shared components | `web/src/lib/ui/<group>/<Name>.svelte` |

If a path does not exist yet, create it with this layout the first time it is needed.

## Hard rules

1. **No game rules in the UI.** Components display what `BloomApi` returns. Share, rank, cooldown remaining, point budget validation, niches: all come from the API. The **mock** may fake them (it stands in for the server), but nothing outside `web/src/lib/api/` computes them.
2. **Components import `$lib/api` only**, never `$lib/api/mock`. Swapping the mock for the real HTTP/SSE client must touch no component.
3. **Tokens only.** No literal colour outside `tokens.css`. Canvas code reads colours through `$lib/theme` (which reads the CSS variables), so the DOM and canvas never drift.
4. **The resource wheel has fixed colours and order**: green → blue → purple → red → orange → yellow, plus Light. One token each. Every time a wheel colour carries meaning outside the map itself (diet picker, legend, leaderboard, heatmap selector), it comes with **its name and a glyph**: colour is never the only signal (colour-blind players exist, and the stand lighting will be bad).
5. **Bots are visibly bots**: grey outline on the map, "bot" label wherever they are listed. They never appear in the leaderboard.
6. **Native elements first**: a clickable thing is a `<button>` or `<a>`.
7. **Copy** is in string files (`web/src/lib/i18n/en.ts`), sentence case, short. Staff must be able to explain any screen in 10 seconds.

## Library map

| Need | Use |
|---|---|
| Sliders (genome traits 0–4), dialogs, tabs, toggles, radio groups (diet picker), tooltips | **Bits UI** (unstyled, styled with our tokens through `data-*` attributes) |
| World map, resource heatmaps, history graph | **Canvas 2D, own code** (`web/src/lib/render/`). No game engine, no chart library |
| Live updates | Svelte 5 runes over the `BloomApi` subscription |
| Everything presentational | Own components |
| Fonts | **Young Serif** (display) + **Atkinson Hyperlegible Next** (body), self-hosted: `web/src/lib/styles/fonts.css`, files in `web/static/fonts/` (OFL licences alongside) |

Anything not in this table (QR code generator, chart lib, icons, fonts, animation…) needs the user's approval first. When approved, add it here **and** to the allowlist in `scripts/check-ui.sh`. Banned: Tailwind, shadcn-svelte, React libraries, icon sets, game engines (Pixi, Phaser, Three).

## Canvas rendering (world map)

- The grid is 160×90 (from the API, never hard-coded). Build the static layers (food, territories, vents, labels) into an offscreen canvas once per frame from the API, then draw event overlays on top at display scale.
- Look and drawing techniques: [references/visual-style.md](references/visual-style.md) (territories not cells, food layer, named top species, event motion).
- Redraw only when a new frame arrives, inside `requestAnimationFrame`. No per-cell DOM. No `$state` on per-cell arrays: keep frames in plain typed arrays and trigger a redraw.
- Handle `devicePixelRatio` and resize. The canvas has a text alternative (a summary: top species, niche of the moment).
- Pure helpers (palette lookup, cell ↔ pixel mapping, colour mixing) live in `.ts` files with unit tests.

## Workflow

1. **Look before building**: `ls web/src/lib/ui/*/`, grep for the concept. Reuse or extend; never fork (`Button2.svelte`).
2. **Check the API**: is the data or action in `BloomApi`? If not, add it to the interface **and** the mock first (that is the contract the Rust server will implement later), then use it.
3. **Build** following the hard rules and `references/surfaces.md` for the surface you are on.
4. **Verify** before saying done:
   1. `bash scripts/check-ui.sh <files>`: fix every hit or justify it.
   2. `npx @sveltejs/mcp svelte-autofixer <file> --svelte-version <from web/package.json>` on every touched `.svelte` file.
   3. `cd web && pnpm check && pnpm test`.
   4. Accessibility pass from `references/accessibility.md` for the surface.
   5. Look at it: run the dev server and check the screen at its real size (1920×1080 for `/screen`, 360×800 for `/play`). Use the `run` skill or a browser tool if available; otherwise say it was not checked visually.

## Red flags

- You are computing a share, rank, cooldown or point total in a component → it belongs in the API (mock now, Rust later).
- You import from `$lib/api/mock` outside `web/src/lib/api/`.
- You typed a hex, `rgb(` or `oklch(` outside `tokens.css`.
- A wheel colour appears without its name or glyph.
- A `{#each}` over 14,400 cells.
