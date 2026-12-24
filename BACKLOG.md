# Backlog

Next implementation steps, in order. Rules and numbers: `food-web-concept.md`. UI rules: `bloom-ui` skill. Milestones refer to §13 of the concept.

## Decided

- Rust is written by both of us; Claude asks for confirmation before each Rust change. Svelte is Claude's.
- Fonts: Young Serif (display) + Atkinson Hyperlegible Next (body), self-hosted. Done: `web/static/fonts/`, `web/src/lib/styles/fonts.css`.
- Look: iteration 6 on the design canvas (neutral outlined labels in both modes).
- Hosting: one remote server; phones and the stand screen both connect to it. The stand's internet connection is handled by the user.
- Hard borders, no wrapping (concept §4.1). No spread direction in the genome.
- Stand perk (§10.4): optional, not now. If it comes back, pick a QR library then. The join QR is one fixed URL (a pre-made image).
- Freeze: at a date-time set by the admin, the simulation stops ticking, the leaderboard freezes and phones turn read-only. The prize claim itself is handled by staff at the stand, nothing to build.
- Storage: **Postgres**. Store the inputs, not the world: action log (each input with the tick it applies to) + a snapshot every minute + a hash and timestamp per tick. Details in the `bloom-core` skill (rule 10).

## Decided by testing (headless balancing, Milestone 1)

- Grid size (160×90 to start), whether vents move and how often, bot scaling.

## 1. Web scaffold

- [ ] Create the SvelteKit app in `web/` (Svelte 5, TypeScript, adapter-static, pnpm, Vitest, Playwright). Keep the existing `web/src/lib/styles/tokens.css`.
- [ ] Routes `/screen`, `/play`, `/admin`; theme switch (`data-theme`), dark by default.
- [ ] `$lib/theme`: reads tokens for canvas code, cached, refreshed on theme change.
- [ ] `pnpm check`, `pnpm test`, `pnpm build`, `scripts/check-ui.sh` all green; update the `verifier` agent if commands differ.

## 2. `BloomApi` facade + mock (Milestone 2 without a server)

- [ ] Types in `web/src/lib/api/` (shapes from `references/api-facade.md`); written to match the future ts-rs output.
- [ ] Mock: port the toy world from `design/prototype/garden.js` (seeded, `?seed=&speed=`), frames as typed arrays, events (takeover, plant), stable species colour slots, niche of the moment.
- [ ] Unit tests: same seed → same frames; Result error codes.

## 3. Big screen `/screen` (Milestone 2)

- [ ] Canvas renderer ported from `design/prototype/garden.js` (looks `dark4`/`dark5`/`light4`): territory smoothing, food glyphs on open ground, vents, labels that avoid vents, glow layer, event overlay on rAF. Spec: `references/design-system.md`.
- [ ] Side panel (title, QR, countdown, leaderboard) and legend strip as Svelte components.
- [ ] Reduced motion; keep 30 fps at 1920×1080 on the stand machine (measure).
- [ ] **Done when** a bots-only mock world is interesting to watch for 5 minutes (concept §13).

## 4. Phone `/play` (Milestone 3, against the mock)

- [ ] Design the phone screens first (canvas boards): onboarding, genome editor, planting, my species, world view, leaderboard.
- [ ] Join flow (pseudo, session, recovery code), installable PWA (manifest, icons).
- [ ] Genome editor: diet picker on the wheel, trait sliders 0–4 with point budget, cooldowns (Bits UI).
- [ ] Plant / Edit / Seed / Restart with the cooldown and error states the API returns.

## 5. Admin `/admin` (Milestone 4)

- [ ] Freeze date-time, vent schedule, bot target, reset, rename/ban, theme switch for the big screen.

## Backend (Rust, written by both; Claude asks before each change)

- [ ] Cargo workspace: `sim`, `game`, `api-types`, `server` (axum), `balance` (see `bloom-core`).
- [ ] Milestone 1: deterministic headless sim + config + `balance` CLI; bots-only world stays alive and varied for 48 simulated hours.
- [ ] `api-types` with ts-rs → `web/src/lib/api/generated/`; swap the mock for the HTTP + SSE client behind `BloomApi`.
- [ ] Scoring (best 2-hour window), freeze, opted-in email export.
- [ ] Persistence in Postgres (choose the crate together): action log, snapshots every 60 ticks, per-tick hash + timestamp; recovery = last snapshot + replay; a test that replaying from a snapshot gives the same hashes as the live run.

## Later

- [ ] `check-architecture.sh` and a balancing agent (recommendation 4).
- [ ] End-to-end test with 3–5 phones against bots.
