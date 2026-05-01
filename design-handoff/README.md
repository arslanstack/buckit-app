# BuckIt — Handoff README

This folder is the complete designer → developer package for **BuckIt**, a personal wishlist app for React Native (Expo).

## What's here

| Path | What it is |
|---|---|
| `BuckIt Prototype.html` | Open in any browser. Interactive prototype with all flows (onboarding, main, add, profile auth + guest, search). The "Tweaks" panel toggles light/dark, accent color, card style, completed-state treatment, and screen routing. |
| `DESIGN_SYSTEM.md` | The spec. Color tokens, type scale, spacing, components, interactions, accessibility, tech notes. **Start here.** |
| `assets/` | All brand SVGs — app icon, logo lockups, splash. |
| `exports/` | Flat PNG snapshots of key screens. |
| `prototype/` | React source for the prototype, organized by `screens.jsx` (main, onboarding, primitives), `screens-2.jsx` (add sheet, profile, search), plus `ios-frame.jsx` and `tweaks-panel.jsx` scaffolding. |

## How to use

1. Open `BuckIt Prototype.html` in Chrome/Safari to feel the app.
2. Toggle Tweaks → Mode/Accent/Metaphor/Completed to compare directions; pick what ships.
3. Read `DESIGN_SYSTEM.md` end-to-end before starting build.
4. Use `assets/*.svg` directly in the Expo project (master icon → `expo-asset` will rasterize).
5. The prototype source isn't production code — it's a visual spec. Translate components to React Native using the tokens in `DESIGN_SYSTEM.md`.

## Open questions for the build

- Sync vs local-only on day one? (Default: local, with guest-prompt CTA in Profile.)
- Push notifications? (Default: no — voice is "never naggy".)
- Sharing wishlists? (Out of scope for v1; include in roadmap.)
