# Design system

What to build with. Values live in `web/src/lib/styles/tokens.css` (the only file with literal colours). Why things look this way: `visual-style.md`. Visual reference: the canvas boards of "iteration 6" at https://claude.ai/artifact/4bBESa7giMp7an6DmPq81f. A copy of the boards and the prototype renderer is in `design/`.

## Modes

- **Dark** (default, `:root`): night garden. Luminous colours on deep blue, additive glow on the map.
- **Light** (`<html data-theme="light">`): botanical paper. Dark ink outlines, no glow.
- One switch for the whole surface. Components never branch on the mode; they use tokens. Canvas code reads mode-dependent numbers (`--map-glow`, `--food-haze-alpha`…) through `$lib/theme`.

## Colour roles

| Role | Tokens | Rule |
|---|---|---|
| Surfaces | `--bg --panel --card --border --card-border` | Map sits on `--bg`, side panel on `--panel`. |
| Text | `--text --text-muted --accent --count` | All pass WCAG AA on `--panel` (ratios in the file). `--count` only for big numbers. |
| Species | `--species-1…8 --species-other --species-bot` | Slot assigned by the API and stable while the species stays in the top 8. Never pick a colour by rank in the UI. |
| Resources | `--res-green…--res-yellow --res-light` | Fixed wheel order. Never shown without its glyph. Never used as a species fill. |

Changing any species or resource value: re-run the colour-blind check (`design/prototype/cvd/`) and keep the closest pair ≥ ~0.09 OKLab under all three simulations.

## Type

- `--font-display` (Young Serif): title, countdown, ranks and shares, map labels. One weight (400); hierarchy comes from size, not weight.
- `--font-body` (Atkinson Hyperlegible Next, variable 200–800): everything people read. Two families in total, no third unless a real need appears. Both are self-hosted: `web/src/lib/styles/fonts.css` + `web/static/fonts/`; never load fonts from Google. 700 for names and emphasis.
- Numbers that change (countdown, shares): `font-variant-numeric: tabular-nums`.
- Eyebrow headings ("Top species", "Leaderboard freezes in"): body font, `--screen-eyebrow`, weight 700, uppercase, `letter-spacing: 1.5px`, `--text-muted`.
- Big screen sizes are px (fixed 1920×1080 canvas). Phone sizes are rem.

## Glyphs (resource shapes)

20×20 viewBox, filled with the resource colour, stroked with `--glyph-stroke` (0.8–1.6 px depending on size). Minimum 13 px.

| Resource | Shape | Path |
|---|---|---|
| green | circle | `M10 3a7 7 0 1 0 0.001 0Z` |
| blue | square | `M4 4h12v12H4Z` |
| purple | triangle | `M10 3l8 14H2Z` |
| red | diamond | `M10 2l8 8-8 8-8-8Z` |
| orange | hexagon | `M6 3h8l4 7-4 7H6l-4-7Z` |
| yellow | star | `M10 2l2.4 5.2 5.6.6-4.2 3.8 1.2 5.6L10 14.4 5 17.2l1.2-5.6L2 7.8l5.6-.6Z` |
| light | sun | `M10 6.5a3.5 3.5 0 1 0 0.001 0Z M10 1v2.5 M10 16.5V19 M1 10h2.5 M16.5 10H19 M3.6 3.6l1.8 1.8 M14.6 14.6l1.8 1.8 M3.6 16.4l1.8-1.8 M14.6 5.4l1.8-1.8` (rays are strokes, not fills) |

## Map components (canvas)

Draw order: food haze (dark only) → territories → territory glow (dark) → food glyphs → vents → labels → event overlay (separate rAF layer).

- **Territory**: one smoothed region per named species (others and bots grouped), flat fill at `--territory-fill-alpha`, outline at `--territory-edge-alpha`. Dark: outline in the species colour + blurred additive copy. Light: ink outline `--territory-edge`. No texture or dots inside.
- **Food glyph**: on open ground only (outside every drawn territory), one per 2×2-cell block, the block's dominant resource. Size 7–15 px by amount, hidden below a minimum. Dark: plus a blurred additive copy.
- **Vent**: halo (dark: radial gradient of the resource colour, radius ~58 px, additive), disc r = 15 px filled with the resource colour mixed `--vent-disc-tint` towards white, 3 px ring in the resource colour, glyph 18 px. Breathing ring every `--motion-vent`.
- **Map label**: pill 28 px high, radius full, `--label-bg`, 1.5 px neutral outline in both modes (`--label-edge`, never the species colour), soft `--label-shadow` (light), 11 px species-colour dot, name in `--font-display` `--map-label` `--label-text`. Only the top 8, one per species, on its largest patch (≥ 25 cells). Never covers a vent or the niche ring: try centre, above, below, left, right, then drop.
- **Niche tag**: same pill with the resource glyph instead of the dot ("Niche: yellow"), plus a dashed rotating ring (r ≈ 30 px, `--event-ring`) around the spot.
- **Event rings**: takeover = small ring 2→16 px over `--motion-ring`; new species = ring 6→54 px over `--motion-ripple`, in the species colour. Dark: additive.
- **Reduced motion**: no breathing, rings or dash rotation; everything else identical.

## Big-screen layout (1920×1080)

- Map 1440×810 top-left, legend strip 1440×270 below, side panel 480×1080 right (`--panel`, 1 px `--border` left edge).
- **Side panel**, top to bottom, gap 30 px, padding 44/40/36: title "Bloom" (`--screen-title`, `--accent`) + tagline; QR 156 px (white quiet zone in both modes) + "Scan to play"; countdown block (eyebrow, `--screen-count` in `--count`, small line); leaderboard (top 5–10); footer note.
- **Leaderboard row**: rank (display, `--screen-number`, muted) · 24 px species dot · name (body 700, `--screen-body`) over diet line (glyph 14 px + "eats blue", `--screen-eyebrow` muted) · share right-aligned (display, tabular).
- **Legend strip**: "How it works" wheel chips (glyph + name → next), one-sentence rule, key swatches (18 px), and the "Niche of the moment" card (380 px, `--card`, `--radius-card`).

## Phone (not designed yet)

Reuses the tokens, glyphs, label pill and leaderboard row. Tap targets ≥ `--tap-min`. Interactive primitives from Bits UI, styled with tokens. Follows the user's text size (rem).

## Rules of thumb

- A resource colour on screen always comes with its glyph; a species colour always comes with its name nearby (label, legend or row).
- No new colour, font or size without adding a token here first.
- Glow is atmosphere; information never depends on it (light mode has none).
