# Food Web: Conference Stand Game, Concept & Rules

> Working title. This document captures the constraints, rules and design decisions agreed so far.
> It is meant as the starting brief for building a prototype.
> All numeric values are **starting guesses to be tuned**, not final balance.

---

## 1. Context & goals

- We have a **stand at a regional tech conference** (2 days, a few hundred attendees, not Devoxx-scale).
- We want an **activity for developers** that:
  - draws people to the stand with a **visual big screen**,
  - is **playable on a phone**, joined by **scanning a QR code**,
  - can be played **on and off** over two days,
  - creates **conversations** with our team about the game and the company,
  - **cannot be trivially solved with AI**,
  - has a **leaderboard**, and the **top 3 players win a prize**.
- We build it ourselves (not an existing product).

### Constraints that shaped the design

| Constraint | Consequence |
|---|---|
| Attendees spend most of their time in talks | Game must **progress while players are away**; no live events requiring immediate reaction. Players act in short bursts (breaks, or discreetly during talks). |
| Small number of players | Game must be **fun with 3 players or 60**. **Bots** fill the world when players are few. |
| AI can solve fixed puzzles | No fixed optimum: the best strategy depends on the **live, shared state of the world**. |
| Prizes for top 3 | Ranking must be **fair to late joiners** and reasonably resistant to multi-accounting. |

---

## 2. Concept summary

A shared, continuously running **ecosystem simulation** shown on the big screen.

Each player designs **one species** (a genome) on their phone and plants it in the world. The species spreads cell by cell across a grid, **eating one resource colour and excreting another**. The outputs of one species become the food of another, so **food chains form on their own**, without players having to coordinate.

Players watch the world, spot **niches** (resources that nobody eats, empty areas near a vent) and tweak their species to take advantage of them. Score is based on the **share of the world** their species occupies.

---

## 3. Glossary

| Term | Meaning |
|---|---|
| **Species** | A genome designed by a player (or a bot). One active species per player. *Analogy: the class.* |
| **Colony** | One grid cell occupied by a species. Has its own energy and age. *Analogy: an instance.* |
| **Strain** | A version of a species' genome. Editing the genome creates a new strain, inherited only by new offspring. |
| **Resource** | One of 6 colours on the resource wheel, stored as quantities per cell. |
| **Light** | Special food source available everywhere at low yield. Not on the wheel. |
| **Vent** | A map hotspot emitting a large amount of one resource colour. |
| **Niche** | A role nobody fills in the food web (e.g. a colour piling up uneaten, an uncontested vent). |
| **Tick** | One simulation step on the server. |

---

## 4. World

### 4.1 Grid
- 2D grid, 16:9 to fit the big screen. Start with **160 × 90** cells.
- Each cell holds:
  - a quantity for each of the 6 resource colours (float or int),
  - **at most one colony** (or empty).
- Edges: **no wrapping** (simpler to read on screen). Open question, see §12.

### 4.2 Resource wheel
6 colours in a fixed cycle:

```
GREEN → BLUE → PURPLE → RED → ORANGE → YELLOW → (back to GREEN)
```

- A species **chooses what it eats** (its diet: one colour, or LIGHT).
- A species **does NOT choose what it produces**: output is **the next colour on the wheel** after its diet.
- With the *Long metabolism* trait, output is **two steps ahead** instead (e.g. eat BLUE → produce RED).
- LIGHT eaters produce **GREEN**.
- Rationale: this prevents targeted griefing (you cannot decide to stop producing someone's food), stays readable and learnable, and lets staff explain it in seconds.

> **Design rule:** every interaction happens through **colours and space**, never through player identity. No mechanic lets you target a specific player.

### 4.3 Food sources (so the world runs on its own)
1. **Light**: available in every cell, infinite, low yield. Guarantees any new species can survive.
2. **Vents**: **6 vents, one per colour**, scattered on the map. Each emits a large amount of its colour per tick into its cell (then diffusion spreads it).
   - Vents **relocate a few times per day** (e.g. aligned with conference breaks) to keep the map changing and open new chances for late joiners.
   - Relocation is passive: nobody needs to react within minutes.
3. **Decay**: when a colony dies, it leaves a small amount of **its species' output colour** in its cell.
   - **Guardrail:** decay must give back **less** than the colony would have excreted while alive, so dying quickly can't be used as a production strategy.

### 4.4 Resource dynamics per cell
- **Diffusion**: each tick, a fraction of each resource flows to the 4 neighbouring cells.
- **Evaporation**: each tick, a small fraction of each resource disappears. Prevents infinite piling up.
- **Cap**: maximum quantity per colour per cell.

---

## 5. Species & genome

### 5.1 Point budget
- Each genome has **10 points** to distribute.
- **Maximum 4 points per trait** (sliders from 0 to 4).
- A trait at 0 still has a baseline value (the species still works).
- Benefits: no extreme builds, at least 3 traits get invested, easy random generation for bots, simple phone UI.

### 5.2 Traits

| Trait | Cost | Effect (0 → 4 points) | Trade-off |
|---|---|---|---|
| **Diet** | free | Choose a colour or LIGHT | n/a |
| **Appetite** | points | Max units eaten per tick: 1 → 5 | Increases upkeep |
| **Fertility** | points | Reproduction threshold: 20 → 8 energy | Offspring start with less energy |
| **Reach** | points | Spread pattern: 0-1 = 4 neighbours, 2-3 = 8 neighbours, 4 = can jump 2 cells | Increases upkeep |
| **Lifespan** | points | Max colony age: 60 → 300 ticks | Slower turnover / adaptation |
| **Vigor** | points | `vigor = 1 + 0.25 × points` (1.0 → 2.0) | Increases upkeep |
| **Long metabolism** | fixed 2 points (on/off) | Output skips 2 steps on the wheel | Fewer points elsewhere |

### 5.3 Energy vs vigor
- **Energy** is a **per-colony resource**:
  - gained by eating,
  - spent on upkeep each tick,
  - split between parent and child on reproduction.
- **Vigor** is a **fixed stat** derived from the genome.
- Takeover strength = `energy × vigor`. A well-fed weak species can still beat a starving strong one.

### 5.4 Starting values (to tune)

| Parameter | Value |
|---|---|
| Energy per unit of vent/wheel resource | 3 |
| Energy from light per tick | 1 (flat, independent of appetite) |
| Upkeep per tick | `0.5 + 0.1 × (appetite + reach + vigor points)` |
| Units excreted per unit eaten | 1 |
| Decay on death | 30% of what the colony would excrete in its lifetime, capped at a small constant |
| Starting energy of a planted colony | 15 |
| Energy split on reproduction | parent keeps 50%, child gets 50% (minus fertility penalty) |

---

## 6. Simulation

### 6.1 Tick
- Server-side, authoritative, deterministic given a seed.
- Target **1 tick every 1-2 seconds**. Visible change should happen within a 15-minute break.
- Colonies are processed in a **random order per tick** (seeded RNG) to avoid directional bias.

### 6.2 Per-colony steps (in order)

```
for each colony (random order):
  1. EAT      take min(appetite, available diet resource in cell) → energy += units × yield
              (LIGHT eaters: energy += light yield)
  2. PAY      energy -= upkeep
  3. EXCRETE  add output colour to the cell (units eaten × excretion ratio)
  4. SPREAD   if energy > reproduction threshold:
                pick a target cell per Reach pattern
                (prefer cells with diet resource available; else random)
                if target empty → create child colony, split energy
                if target occupied by another species → try TAKEOVER
  5. AGE/DIE  age += 1
              if energy <= 0 or age > lifespan → remove colony, apply DECAY
```

### 6.3 Per-cell steps (after colonies)

```
for each cell:
  vents emit their colour
  diffuse resources to neighbours
  evaporate a fraction
  clamp to cap
```

### 6.4 Takeover (conflict)
- Happens when a colony tries to spread into a cell occupied by **another species**.
- Attacker wins if:

  ```
  attacker.energy × attacker.vigor > defender.energy × defender.vigor × DEFENDER_BONUS
  ```

  with `DEFENDER_BONUS = 1.5`.
- On success: defender colony is removed (with decay), attacker places a child there (energy split as usual).
- On failure: attacker pays a small energy cost (e.g. 2) and does not spread this tick.
- **No hunting**: colonies never eat other colonies. (Possible later extension.)
- **Spawn protection**: a newly planted species cannot be taken over for **10 minutes**.

---

## 7. Player actions

| Action | Description | Constraints |
|---|---|---|
| **Create species** | Choose pseudo (first time), design genome, pick an empty cell to plant | Gets spawn protection |
| **Edit genome** | Creates a new strain, inherited only by **new** offspring, so it spreads gradually | Cooldown **5 min** |
| **Seed** | Plant a new outpost of the same species on an empty cell elsewhere | Costs **20% of your colonies** (removed at random); cooldown **10 min** |
| **Restart** | Abandon the species (colonies turn grey and die off over a few ticks) and plant a new design anywhere | Best score window is **kept**. Spawn protection only if no restart in the last **30 min** |
| **Replant after extinction** | If the species has died out, plant again for free | Same as Restart |

- **One active species per player.**
- Choosing where to plant is part of the strategy (near a vent? in an empty niche?).

---

## 8. Bots

- Bots are species that follow **exactly the same rules** as players. No special powers.
- **Visually marked**: grey outline on the big screen (and in the phone view).
- **Excluded from the leaderboard** (filtered on the backend).
- **Number of bots scales inversely with active players**, targeting a world occupancy level (e.g. 40-60% of cells occupied).
  - Few players: bots fill most of the world.
  - Many players: bots mostly disappear (they're no longer replanted when they die out).
- **Mixed strength**: generate genomes by randomly spreading 10 points (max 4/trait), optionally weighted by archetype:
  - *Grazer* (appetite, lifespan), *Spreader* (fertility, reach), *Tank* (vigor, lifespan), *Specialist* (long metabolism).
  - Bots may make simple decisions (e.g. pick a diet that's in excess on the map) but should be **beatable by a thoughtful human in a few tweaks**.
- **Bootstrap**: at world start, bots populate the base of the food web (light eaters + one eater per vent colour) so the wheel turns before the first player joins.

---

## 9. Scoring & leaderboard

- Every **minute**, sample each species' **share of occupied cells** (colonies / total cells).
- **Score = best rolling 2-hour average** of that share, over the whole event, up to freeze time.
  - Late joiners can still win.
  - Going extinct doesn't erase a past good run.
- **Leaderboard freeze** at a fixed, announced time (e.g. afternoon break on day 2).
- **Winners announced at the stand** at a fixed time, which brings people back to the stand.
- Bots never appear in the ranking.
- Leaderboard shown on the big screen and on phones.

---

## 10. Identity, sessions & prizes

### 10.1 Signup
- Pseudo (required, unique, moderated: profanity filter + staff ability to rename/ban).
- Email (**optional, unverified**), linked to the pseudo.
- **Separate, unticked checkbox** for marketing consent. Playing must not require consent. *(Have the final wording checked by whoever handles GDPR.)*

### 10.2 Session lifecycle
1. Scan QR → web app opens (PWA, "Add to home screen" prompt).
2. First visit → signup.
3. Server creates the player and a **server-side session**; the client gets an **opaque token** in an `httpOnly`, `Secure`, `SameSite=Lax` cookie, valid until the end of the event plus a few days.
4. A **recovery code** (e.g. 4 words, `amber-otter-tide-nine`) is displayed once, with a prompt to screenshot it.
5. Player designs/plants, closes the tab; the simulation continues on the server.
6. Returning via QR, bookmark or home-screen icon → cookie restores the session.
7. Phone live view via **SSE**: own species stats plus a **downscaled world snapshot every few seconds** (not the full grid every tick).
8. At freeze → app becomes read-only and shows the final ranking.
9. After the event → delete data after a defined retention period, except emails with marketing consent.

**Known pitfall:** some QR scanner apps open links in an **in-app browser with separate cookie storage**, and private browsing loses cookies. The recovery code ("Already playing? Enter your code") handles this; as a last resort, staff can reattach an account after checking the badge.

### 10.3 One prize per person (no email verification)
- No anti-multi-account mechanism in the app; enforce it **at prize claim**:
  - Winner shows their **logged-in account** on their phone at the stand (session = proof of ownership).
  - Staff check the **conference badge** and record the name (badge = proof of identity).
  - **One prize per name.** If one person holds two top-3 spots, they get one prize and the next player moves up.
- Rules state clearly: only one account per person can win.
- Multi-accounting has limited benefit anyway: each account is a separate species competing with the others.
- Optional: if conference badges have an attendee QR, scan it at claim time.

### 10.4 Stand-only perk (optional)
- A **QR code displayed at the stand** gives a small perk once per break (e.g. one extra mutation/edit without cooldown, or a free Seed without the 20% cost).
- Brings people to the stand without time pressure. Never required to compete.

---

## 11. Screens

### 11.1 Big screen (stand)
- Full world view: colonies as coloured cells (by species, with diet colour visible), resources as a soft glow underneath, vents highlighted.
- Bots with grey outline.
- Side panel: leaderboard (top 10), countdown to freeze, QR code to join, a short "how it works" (resource wheel diagram).
- Optional: highlight of "niche of the moment" (colour piling up uneaten) to spark conversations.

### 11.2 Phone
- **Onboarding** (one screen): resource wheel + "design a species, plant it, check back between talks".
- **Genome editor**: diet picker (wheel), sliders 0-4, points counter, cooldown indicator.
- **Planting**: map view (downscaled), tap an empty cell.
- **My species**: colony count, current share, best 2-hour score, rank, recent history graph.
- **World view**: downscaled live map, resource heatmap per colour (to spot niches).
- **Actions**: Edit / Seed / Restart with cooldowns shown.
- **Leaderboard**.

---

## 12. Open questions

- Grid size relative to expected player count (160×90 = 14,400 cells; enough?).
- Tick speed and resource numbers: needs a balance pass with a headless simulation.
- Edge wrapping (torus) or hard borders?
- Vent relocation: on a schedule aligned with breaks, or random within time windows?
- Can a species pick its spread direction, or is it always "towards food, else random"?
- Exact bot scaling algorithm and occupancy target.
- Should the stand perk exist, and what exactly is it?
- Prize claim flow details and timing.
- Hosting: single instance is enough at this scale; what about persistence/snapshotting so a crash doesn't wipe the world?

---

## 13. Prototype plan (suggested)

### Milestone 1: Headless simulation
- Pure simulation core (grid, resources, vents, colonies, tick, takeover, decay) with a seeded RNG.
- Config file for all tunable parameters (§5.4, §6, §8).
- Bot genome generator.
- Run N ticks with only bots and output stats (occupancy per species, resource totals) for balance tuning.
- **Done when:** a bots-only world stays alive and varied for 48 simulated hours (no total extinction, no single species above ~50% for long).

### Milestone 2: Big-screen renderer
- Web page rendering the world live (canvas), plus leaderboard and QR.
- **Done when:** watching a bots-only world for 5 minutes is visually interesting.

### Milestone 3: Player loop
- Signup / session / recovery code.
- Genome editor, planting, edit/seed/restart with cooldowns.
- SSE updates to phones.
- Bot scaling based on active players.
- **Done when:** 3-5 people on phones can play against bots end to end.

### Milestone 4: Event features
- Scoring (minute sampling, best 2-hour window), leaderboard, freeze.
- Moderation (rename/ban pseudo), admin page (freeze time, vent schedule, bot target, reset).
- World persistence/snapshots.
- Data retention / export of opted-in emails.

### Engineering notes
- Simulation must be **deterministic** given seed + player actions (easier debugging and replays).
- Keep the simulation core **independent of transport/UI** (e.g. hexagonal style), so it can be run headless for balancing and tested in isolation.
- Player actions are queued and applied at the start of the next tick.
- Backend is authoritative; clients never compute the simulation.
