# Accessibility rules

Target: **WCAG 2.1 AA** on `/play` and `/admin`, at phone width first. `/screen` is a non-interactive display: it follows the contrast, colour and motion rules below and has a text alternative for the map, but keyboard rules do not apply to it.

Each rule cites its WCAG criterion. A rule marked **project rule** goes beyond AA: report a miss as a project-rule failure, not an AA failure.

## Structure and semantics (1.3.1, 2.4.2, 2.4.6, 4.1.2)

- Native elements first: `<button>` acts, `<a href>` navigates. Never a `<div>` with `onclick` (`check-ui.sh` flags it).
- One `<h1>` per screen, headings in order. Landmarks: `<main>`, `<nav>`, `<header>`.
- Lists are `<ul>`/`<ol>`. The leaderboard is a `<table>` (or an `<ol>`) with readable rank, pseudo and score.
- Every route sets a `<title>`.
- ARIA only when no native element or Bits UI primitive does the job.

## Names, labels and state (1.1.1, 2.5.3, 3.3.2, 4.1.2)

- Every input has a visible `<label>`. The genome sliders each have a label and announce their value ("Appetite, 3 of 4").
- The diet picker is a radio group (Bits UI): each option is named by its colour name, not only shown as a swatch.
- The points counter is announced when it changes (live region, `role="status"`).
- Icon-only controls have an accessible name.
- The world map canvas has a text alternative: a short summary (your species' share, top species, niche of the moment) next to it or via `aria-describedby`.

## Keyboard and focus (2.1.1, 2.1.2, 2.4.3, 2.4.7, 3.2.1, 3.2.2)

- Everything on `/play` and `/admin` works from the keyboard, in reading order. No positive `tabindex`.
- Focus always visible (a token-based ring; pair box-shadow rings with `outline: 2px solid transparent` for forced-colours mode).
- Planting on the map is also possible without precise tapping: arrow keys move a cell cursor, Enter plants.
- Dialogs (confirm Restart, Seed cost): focus in, Escape closes, focus returns. Bits UI handles it; do not override it.
- Changing a slider never submits by itself; an explicit "Apply" does (3.2.2).

## Async states and messages (2.2.1, 3.3.1, 3.3.3, 4.1.3)

- Results of actions go in a live region already present in the DOM: `role="status"` for success, `role="alert"` for errors.
- Errors say what happened and what to do ("Edit available again in 3 min"). Never a raw error code.
- Cooldowns are shown as "available in 3 min", not only as a disabled control.

## Contrast, colour and zoom (1.4.1, 1.4.3, 1.4.4, 1.4.10, 1.4.11)

- Text 4.5:1 (3:1 large). Controls, focus rings and meaningful graphics 3:1, on the dark theme too.
- **Colour is never the only signal.** Wheel colours always come with a name and a glyph outside the map itself. Your own species is marked on the map by more than its colour (outline or marker). Bots: grey outline **and** a label in lists.
- Check the six wheel colours and the species palette with a colour-blindness simulator (deuteranopia, protanopia, tritanopia). Adjacent wheel colours must stay distinguishable on dark.
- Text scales to 200% without clipping. No horizontal scroll at 320 px.

## Touch and motion (2.2.2, 2.3.1, project rules)

- **Project rule:** touch targets at least 44×44 px on `/play`.
- **Project rule:** UI motion (transitions, sheets) respects `prefers-reduced-motion`. The living world on `/screen` is the content itself (2.2.2 "essential" exception), but cooldown timers and counters do not animate with reduced motion.
- Nothing flashes more than three times a second (2.3.1). Watch vent relocation and takeover effects.

## How to check

1. Keyboard pass on `/play` and `/admin`: tab through, open/close every dialog, plant a species without a mouse.
2. Screen reader pass (Orca on Linux, TalkBack on Android): sliders, diet picker, points counter, action results.
3. Zoom 200%, then 320 px width.
4. Reduced motion on.
5. Colour-blindness simulation (browser devtools → Rendering → Emulate vision deficiencies) on `/screen` and the diet picker.
