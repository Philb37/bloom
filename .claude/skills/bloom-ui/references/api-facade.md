# `BloomApi` facade and the mock

## Layout

```
web/src/lib/api/
  index.ts          exports `api: BloomApi` (picks the implementation) and the types
  types.ts          the contract: DTOs + the BloomApi interface (hand-written now; generated from Rust with ts-rs later)
  mock/             fake implementation for the front-only prototype
    world.ts        toy world generator / stepper (seeded)
    ...
  http/             (later) the real client: fetch for commands, SSE/WebSocket for the feeds
```

Only `web/src/lib/api/` knows which implementation is used. `check-ui.sh` flags imports of `lib/api/mock` elsewhere.

## Contract shape

Commands return a typed result: `{ ok: true, value } | { ok: false, error: ErrorCode }`. Error codes are an enum (`cooldown_active`, `cell_occupied`, `over_budget`, `pseudo_taken`, `frozen`…). The UI maps them to copy; it never shows raw codes.

Feeds are subscriptions that return an unsubscribe function, for example:

- `subscribeWorld(onFrame)`: big screen, full-resolution frames.
- `subscribeMyView(onUpdate)`: phone, own species stats + downscaled snapshot every few seconds (§10.2 step 7).
- `subscribeLeaderboard(onUpdate)`.

World frames are **typed arrays**, not arrays of objects. That is cheap to render and close to what the server will send:

```ts
interface WorldFrame {
  tick: number;
  width: number; height: number;          // 160 × 90, from the server
  colony: Uint16Array;                     // per cell: species index, 0 = empty
  resources: Uint8Array[];                 // one per wheel colour, quantised 0–255 per cell
  vents: Vent[];
  species: SpeciesInfo[];                  // index → id, pseudo, colour token, diet, isBot
}
```

Treat these shapes as a starting point. When the Rust side exists, the DTOs in `crates/api-types` become the source and `types.ts` is generated. Any change made to `types.ts` before then is a proposal for that contract: keep it small and named in the domain language.

## The mock

- **Purpose:** make the design feel real. A living, changing world on `/screen`, a phone flow that responds, cooldowns that tick down, a leaderboard that moves.
- **Seeded and reproducible** (a small seeded PRNG): the same seed always gives the same world, so screenshots and visual checks are stable. Expose the seed and a speed multiplier through query params (`?seed=42&speed=10`) to see hours of play quickly.
- **Good enough, not faithful.** A rough cellular automaton inspired by the concept (spread towards food, wheel outputs, vents, bots) is enough. Do not try to implement the real balance there: that is the Rust core's job, and the mock is thrown away.
- **Fakes the server's answers too:** scores, ranks, niches, cooldowns and validation live here, behind the interface, with the same error codes the server will use.
- Scenarios worth having: empty world (just bots), crowded world (60 players), a player's species going extinct, freeze reached, connection lost.
- Must run in the browser main thread without jank at 1 tick/s. If it needs more, use a Web Worker inside `mock/`.
