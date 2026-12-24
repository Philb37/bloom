# design/

Reference material from the design exploration. Not shipped, not imported by `web/`.

| Path | What |
|---|---|
| `canvas/` | Source of the design canvas boards (copy of https://claude.ai/artifact/4bBESa7giMp7an6DmPq81f). The artifact is the live version; this copy keeps the history in git. |
| `prototype/garden.js` | The prototype map renderer and toy world behind the boards: territory smoothing, label placement, food glyphs, vents, event overlays. Reference to port into `web/src/lib/` (renderer) and the mock (toy world). Looks: `dark4` = current dark mode, `light4` = current light mode (iteration 6); the others are earlier iterations. |
| `prototype/harness.html` | Opens the renderer full size: `harness.html#dark3` or `#light4` (needs network for fonts). |
| `prototype/cvd/` | Colour-blind check. `node design/prototype/cvd/cvd.cjs` reads `web/src/lib/styles/tokens.css` and fails if two species or two resources get too close under protanopia, deuteranopia or tritanopia. `opt.cjs` searches for new palettes. |

The rules themselves are in `.claude/skills/bloom-ui/references/design-system.md` (what to build) and `visual-style.md` (why). Values are in `web/src/lib/styles/tokens.css`.
