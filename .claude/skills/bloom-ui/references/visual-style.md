# Visual style

Exploration canvas: https://claude.ai/artifact/4bBESa7giMp7an6DmPq81f (newest iteration at the top; the first pixel-art try, rejected, at the bottom). The resulting spec: `design-system.md`.

## Agreed principles (apply to any look)

1. **Territories, not cells.** The map shows each species as one smooth region with one outline. Open ground is drawn as one region too. Cells only show when zoomed in on the phone (planting).
2. **Food stays visible.** Resources are drawn on open ground as small glyphs in the resource's wheel colour, sized by amount (see Current direction).
3. **One job per visual channel.** Fill colour = species. Resource colours only appear as food and vents, in a different form (haze, wash, small dots) so they never look like a species. Diet is shown in labels, the leaderboard and the phone, not drawn on every cell.
4. **Hierarchy.** The top species (8 in the exploration) get distinct colours and their **name written on the map**. All other species share one calm "others" tone, bots another, so the map has few, meaningful borders. Species colours are stable (assigned by the API), never re-coloured by rank.
5. **Motion tells events, not texture.** Takeovers flash a small ring, new species ripple, vents breathe slowly, the niche of the moment has a dashed ring and a tag. Everything else is calm. Reduced motion: the map renders without these animations.
6. **Light, not murky.** Avoid low-lightness, earthy, desaturated palettes (they read as dark and "old"). Dark backgrounds are allowed only with luminous colours on them.
7. **Glyphs with wheel colours** everywhere a resource colour carries meaning: green ● circle, blue ■ square, purple ▲ triangle, red ◆ diamond, orange ⬢ hexagon, yellow ★ star, light ☀ sun. Vents are drawn as their glyph.

## Current direction (iteration 6 is current)

- **Dark and light mode of one look**: dark = the night garden (glowing outlines), light = the botanical paper (ink outlines). Boards "Dark mode" and "Light mode" on the canvas.
- **Food as shapes, not haze**: small resource glyphs on open ground. Shape + colour = which resource, size = how much. Haze was hard to read at a glance.
- **Colour-blind-safe palettes, measured**: species and resource colours are chosen so that the closest pair stays at least about 0.09 apart in OKLab under protanopia, deuteranopia and tritanopia (Machado 2009 simulation). The first palettes dropped to 0.013. Re-run the check whenever a palette changes (board "Colour-blind check").

| | Dark | Light |
|---|---|---|
| Species (top 8) | `#96c0fe #e58212 #b6f8d6 #bf7ee6 #ffe939 #86ab7a #f5b1b8 #bdc83a` | `#0f3bb7 #f87f02 #03b4e9 #870168 #695016 #737ef9 #ad6d42 #7c6495` |
| Resources (G B P R O Y) | `#88f1a9 #3cbbf9 #806fcd #f07e8a #bd6710 #cbb80f` | `#447b19 #0e4391 #953cd1 #82182e #e57f4f #d0c047` |

- **Territories**: flat wash, no dots inside (decided 2026-12-22).
- **Food is drawn only where the map shows open ground** (the smoothed territory shape), never inside a drawn territory. Empty cells inside a territory do hold food (decay, neighbours' output), but showing it there reads as "food inside a colony".
- **Dark mode keeps the night garden's glow** (iteration 5): soft halo around each vent, a faint additive food haze for atmosphere under the food shapes, glowing territory outlines, event rings drawn additively. The haze is atmosphere only; the shapes carry the information.
- **Vents**: a disc tinted with the vent's resource colour (not pure white), ring and glyph in that colour.
- **Labels are outlined** (iteration 6). Light: white pill, ink outline, soft shadow; a near-white pill on the paper background had a 1.1:1 edge and disappeared. Dark: dark pill with a neutral pale outline (chosen over an outline in the species colour, 2026-12-24).
- **Labels never cover a vent or the niche ring**: vents are reserved space; a label tries positions around its territory before it is dropped.
- **Fonts** (decided 2026-12-24): Young Serif for titles, map labels and big numbers; Atkinson Hyperlegible Next for everything people read. Self-hosted. Samples on the canvas ("Type samples"). Avoid the overused AI defaults (Inter, Space Grotesk, DM Sans, Fraunces, Poppins, Montserrat…).

## Earlier candidate looks

| Look | Summary | Fonts used in the exploration |
|---|---|---|
| A · Night garden | Navy background, luminous fills with glowing edges, food as coloured haze | Space Grotesk + Inter |
| B · Botanical | Paper background, watercolour washes with ink outlines, small ink sprigs, food as soft wash | Fraunces + Inter |
| C · Dot garden | Light background, one dot per cell sized by energy, soft territory tint, food as small pastel dots | DM Sans + Inter |

Fonts and the final look need the user's approval before going into `web/` (library map). Until then keep map rendering behind one `render(frame)` entry point per look.

## Technique notes (from the exploration)

- Territory layer: group labels (top species / others / bots / ground), run a 3×3 majority filter twice on the cell grid to remove one-cell confetti, then sample a smooth kernel at half the map resolution and threshold it. Edge = where the winning share is near 0.5.
- Food layer: one pixel per cell (dominant resource, alpha by amount), drawn upscaled with a blur.
- Rebuild the static layers once per tick into an offscreen canvas. Per animation frame, draw that canvas plus the event overlays only.
