---
name: bloom-core
description: Bloom's Rust rulebook — hexagonal-lite crate layout, a pure and deterministic simulation core, config-driven parameters, the tick order from the concept, and how to test and balance it. Load it before writing, reviewing or explaining anything in crates/**, before changing a DTO in crates/api-types, and when the UI needs a new server operation.
---

# Bloom core

Pair with the global `rust-best-practices` skill for idioms. This skill covers what is specific to Bloom. Rules and numbers come from `food-web-concept.md`; when code and concept disagree, point it out instead of silently "fixing" either.

The Rust is written by both the user and Claude (see `CLAUDE.md`). Review and explain freely, but **get the user's confirmation before writing or changing any Rust**, for each change.

## Crates and dependency rule

| Crate | Role | May depend on (workspace) |
|---|---|---|
| `bloom-sim` (`crates/sim`) | World: grid, resources, vents, colonies, genomes, tick, takeover, decay. Pure | nothing |
| `bloom-game` (`crates/game`) | Players, species ↔ player, strains, cooldowns, Plant/Edit/Seed/Restart, bots and their scaling, scoring (minute samples, best 2-hour window), freeze. Pure | sim |
| `bloom-api-types` (`crates/api-types`) | HTTP/SSE DTOs, `#[derive(TS)]` (ts-rs) to generate the contract types into `web/src/lib/api/generated/` (never edited by hand; a drift is a `pnpm check` error) | nothing |
| `bloom-server` (`crates/server`) | Composition root on **axum**: routes, sessions/cookies, SSE feeds (`axum::response::Sse`), tick loop, snapshot store, static `web/build` (`tower-http` `ServeDir` with SPA fallback) | game, sim, api-types |
| `bloom-balance` (`crates/balance`) | Headless CLI: config + seed + N ticks → stats (CSV/JSON) | game, sim |

"Hexagonal-lite" means: the core is pure and the shell is thin, **without** a port for everything. Add a trait only where two real implementations exist (e.g. `SnapshotStore`: Postgres in prod, in-memory in tests). Time and randomness are **values passed in**, not traits.

## The rules

1. **`sim` and `game` are pure.** No I/O, no async, no tokio, no web framework, no logging subscriber (the `tracing` macros are fine), no serialization *format* crate. `serde` derives are allowed (snapshots), `serde_json`/`bincode` live in `server`.
2. **Deterministic.** Same seed + same ordered action log → bit-identical world.
   - RNG: a seedable PRNG (e.g. `rand_chacha::ChaCha8Rng`) **owned by the world state** and included in snapshots. Never `thread_rng`, never `rand::random`.
   - No `SystemTime::now` / `Instant::now` in `sim`/`game`. The sim counts ticks. The game receives `now` (a timestamp) as an argument for cooldowns, spawn protection, scoring and freeze.
   - No iteration over `HashMap`/`HashSet` where order matters: use `Vec` indexed by id, or `BTreeMap`.
   - **Integers only** in `sim`/`game` state: resource quantities, energy, vigor (e.g. vigor ×100) and config values are integers or fixed-point. No `f32`/`f64` in state or tick logic (floats are fine in `balance` output stats).
3. **Config, not constants.** Every number from the concept (§5.4, §6, §8: yields, upkeep, caps, diffusion, evaporation, defender bonus, cooldowns, grid size, occupancy target…) lives in one `Config` struct, loaded by the shell (TOML), passed into the core. Tests build configs explicitly.
4. **Follow the concept's tick order** (§6.2 per-colony: eat → pay → excrete → spread → age/die, in seeded random order; then §6.3 per-cell: vents → diffuse → evaporate → clamp). Player actions are queued and applied at the start of the next tick.
5. **Invariants in types.** `Genome` can only be built through a constructor that enforces the 10-point budget and the 0–4 per-trait cap; `Diet` is an enum (six colours + Light); output colour is computed from the diet, never stored separately; newtype ids (`SpeciesId`, `PlayerId`, `StrainId`).
6. **No identity targeting.** Nothing in the API or the rules lets an action reference another player's species (concept §4.2 design rule).
7. **Bots follow the same rules**: they go through the same action path as players, with a bot flag used only for display and leaderboard filtering.
8. **The server is thin.** Handlers parse → call `game` → map to DTOs. Shared handles (action sender, frame receivers, config) go in axum `State`. The tick loop owns the world (no lock around it). It receives actions through a channel and publishes frames to the SSE feeds through a broadcast/watch channel. CPU work of a tick runs off the async executor if it ever gets heavy.
9. **Errors**: `thiserror` enums in `game` that map 1:1 to the error codes the UI knows (`cooldown_active`, `cell_occupied`, `over_budget`, …). No `unwrap` outside tests.

10. **Persistence: store the inputs, not the world** (Postgres, `server` only).
    - **Action log**: every input that changes the world, with the **tick it is applied at** (assigned by the tick loop when it dequeues the action, never the phone's clock) and a sequence number for the order within that tick. Inputs = player actions, admin actions, and anything else from outside the core (e.g. the active-player count if bot scaling uses it). Only accepted actions are logged; a replay applies them without re-validating.
    - **Snapshot every 60 ticks**: the full world (RNG included), binary (`serde` + a compact format + compression, in a `bytea`), tagged with the sim version and a hash of the config. Not one per input: the tick in the log already says when each input happened.
    - **Per tick**: state hash and the `now` passed to `game` (8 + 8 bytes), so a replay is exact and divergence is caught.
    - Recovery = last snapshot + replay the log from that tick. Replay anything later = nearest snapshot + simulate forward.
    - Freeze: at the configured date-time the tick loop stops, the leaderboard is final, actions are refused.

## Testing

- **Unit tests** per step (eat, pay, excrete, spread, takeover, decay, diffusion) on tiny grids with explicit configs.
- **Property tests** (`proptest`): at most one colony per cell, resources never above cap or negative, genome budget always respected, decay always below lifetime excretion (§4.3 guardrail), takeover formula with `DEFENDER_BONUS`.
- **Determinism test**: run the same seed + action log twice → identical state hash. Run it after a snapshot round-trip too.
- **Balance runs** (`bloom-balance`): the Milestone 1 "done" criterion: a bots-only world stays alive and varied for 48 simulated hours (no total extinction, no species above ~50% for long). Output per-species occupancy and resource totals over time.

## When reviewing Rust

Report `file:line` — rule broken (number above) — why it matters for Bloom (one sentence) — direction for the fix. Separate **architecture/determinism** findings (must fix) from **idiom** suggestions (`rust-best-practices`). Mention what is good when it illustrates a rule well.

## When the UI needs something

The front-only prototype extends `BloomApi` + its mock first (see `bloom-ui` → `references/api-facade.md`). Those additions are the backlog for the server: when the Rust side starts, list every `BloomApi` method and error code as the operations `game`/`server` must provide.
