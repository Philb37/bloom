# The three surfaces

One SvelteKit SPA (adapter-static, no SSR), three route groups. Each has a different audience and different constraints. Design for the surface, not a generic "dashboard".

## `/screen`: big screen at the stand (concept §11.1)

**Audience:** people walking past, 2–4 m away, plus staff explaining the game. Nobody touches it.

- 1920×1080 landscape, full-screen, no scrolling, no hover states, no cursor. Must also hold at 1280×720 (projector).
- Layout: world map dominant (16:9 grid fits naturally), side panel with leaderboard top 10, countdown to freeze, the **QR code to join**, and a tiny "how it works" resource wheel.
- Readable from a distance: large type, high contrast, dark background (the glow reads better on dark, and it looks good in a dim hall).
- Bots: grey outline. Vents: highlighted, with their colour's glyph.
- Optional "niche of the moment" callout (a colour piling up uneaten): it starts conversations, so make it visible.
- Runs unattended for hours: no memory growth, reconnects by itself if the feed drops, shows a discreet "reconnecting" state instead of freezing.
- Motion is the content (the living world). No decorative animation on top of it.

## `/play`: phone PWA (concept §10.2, §11.2)

**Audience:** developers between talks or discreetly during one. Short bursts, one hand, often in a dark room.

- Mobile-first, 360×800 reference, works at 320 px wide. Dark theme by default (dark talk rooms, discreet use).
- 44×44 px minimum touch targets. Primary actions reachable with the thumb (bottom of the screen).
- Screens: onboarding (one screen), signup (pseudo, optional email, unticked marketing checkbox, separate), recovery code display, genome editor, planting (tap an empty cell on the downscaled map), my species, world view with per-colour heatmap, actions (Edit / Seed / Restart with cooldowns), leaderboard.
- Genome editor: diet picker shaped like the wheel (colour + name + glyph), sliders 0–4, a points counter that blocks submitting over 10 (the limit comes from the API config). Show which strain is live and that edits spread gradually.
- Cooldowns: always show when an action becomes available again, never only a disabled button.
- Returning players: the session is restored by cookie. "Already playing? Enter your code" must be easy to find from the first screen (in-app QR browsers lose cookies).
- After freeze: read-only, final ranking.
- PWA: manifest, icons, "Add to home screen" prompt. Offline is not a goal: show a clear "no connection" state.

## `/admin`: staff only

**Audience:** the team at the stand, on a laptop or phone.

- Plain and functional: freeze time, vent schedule, bot occupancy target, rename/ban a pseudo, reset the world, export opted-in emails.
- Destructive actions (reset, ban) need a confirmation that names what will happen.
- No design effort beyond clarity. It reuses the same components and tokens.

## Shared

- Tokens and components are shared across the three. The big screen and the phone use the same colours for the wheel and the species.
- Species colours are assigned by the API (stable per species), never picked by the UI.
