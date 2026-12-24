# Bloom — project rules

Conference stand game: a shared ecosystem simulation on a big screen, played from phones (QR → PWA). Each player designs one species; food chains emerge from the resource wheel. **Source of truth for rules and numbers: `food-web-concept.md`** (all values there are starting guesses, tuned later in config, never hard-coded).

## Current phase: front-only prototype

There is no backend yet. The goal is to see and iterate on the design: big screen, phone flow, admin.
- The UI talks to a `BloomApi` facade (`web/src/lib/api/`). For now it is backed by a **mock** (`web/src/lib/api/mock/`) that fakes a living world (seeded, reproducible). The mock is disposable. The real Rust server replaces it later behind the same interface.
- Components never import the mock directly and never compute game rules. See the `bloom-ui` skill.

## Who writes what

- **Svelte UI (`web/`)**: written by Claude, following the `bloom-ui` skill.
- **Rust (`crates/**`)**: **written by both** the user and Claude. Claude writes Rust **only after the user confirms** that specific change (ask first, every time). Reviewing and explaining are always fine (`rust-reviewer`).

## Architecture (hexagonal-lite)

```
web/                  SvelteKit SPA (adapter-static): /screen (big screen), /play (phone PWA), /admin
crates/sim            bloom-sim     Pure, deterministic simulation: grid, resources, vents, colonies, tick, takeover, decay
crates/game           bloom-game    Pure game rules: players, strains, cooldowns, seed/restart, bots, scoring. Time is passed in
crates/api-types      bloom-api-types  HTTP/SSE DTOs, TS types generated with ts-rs
crates/server         bloom-server  Composition root: HTTP + SSE, tick loop, snapshots, sessions (axum)
crates/balance        bloom-balance Headless CLI: config + seed → stats, for balancing (Milestone 1)
```

- Dependencies point inward: `sim` ← `game` ← `server`, `balance`. `sim` and `game` do no I/O, read no clock, use no global RNG.
- Ports (traits) only where a real swap exists (e.g. snapshot storage). No ceremony for its own sake.
- Simulation is deterministic: same seed + same action log → same world. The server is authoritative; clients never simulate.
- Details: `bloom-core` skill.

## Domain language

Use the concept's words in code, UI and copy: **Species** (genome, one per player), **Colony** (one occupied cell), **Strain** (genome version), **Resource** (6 wheel colours: green, blue, purple, red, orange, yellow) and **Light**, **Vent**, **Niche**, **Tick**, **Diet**, traits **Appetite / Fertility / Reach / Lifespan / Vigor / Long metabolism**, actions **Plant / Edit / Seed / Restart**. Design rule: interactions go through colours and space, never through player identity.

## Skills, agents, workflows

| Kind | Name | Use |
|---|---|---|
| Skill | `bloom-ui` | Rules for `web/`: surfaces, `BloomApi` + mock, tokens, canvas rendering, accessibility, `check-ui.sh` |
| Skill | `bloom-core` | Rules for `crates/**`: hexagonal-lite, determinism, config, testing |
| Skill (global) | `svelte-core-bestpractices`, `svelte-code-writer`, `rust-best-practices` | Language-level guidance |
| Agent | `svelte-file-editor` | Writes/edits Svelte files (project version: + `bloom-ui`) |
| Agent | `ui-reviewer`, `rust-reviewer` | Read-only reviews |
| Agent | `verifier` | Runs the checks, reports failures only |
| Workflow | `/review [ref]` | Diff → matching reviewers in parallel + verifier → one report |

## Commands

- Web (in `web/`): `pnpm dev` · `pnpm check` · `pnpm test` · `pnpm build`
- Guardrails: `bash scripts/check-ui.sh [files]`
- Rust (once the workspace exists): `cargo fmt --all --check` · `cargo clippy --workspace --all-targets -- -D warnings` · `cargo test --workspace`
