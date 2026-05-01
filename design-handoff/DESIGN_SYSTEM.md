# BuckIt — Design System & Handoff

> Personal wishlist app. "Save it before you forget it."
> React Native (Expo). iOS + Android. Mobile portrait.
> Editorial-meets-playful: confident grotesk type, one expressive italic serif for the wordmark, warm off-white paper, single yellow accent.

---

## 1. Brand

**Name:** BuckIt — playful nod to "bucket list," with the `!` as a permanent visual signature.
**Voice:** dry, pocket-sized, never naggy. "Save it for later." Never "Don't forget!"
**Logo:** italic serif `BuckIt` + 8% accent dot trailing the `t`. Mark is the same italic `B!` inside a rounded square.

Logo files in `assets/`:
- `logo-wordmark.svg` — primary, horizontal lockup
- `logo-combo.svg` — mark + wordmark, for splash & marketing
- `logo-mark.svg` — square mark only (160 × 160)
- `app-icon.svg` — 512 master; export 1024 / 180 / 167 / 152 / 120 / 87 / 80 / 60 / 40 / 29 / 20 (iOS) and adaptive icon foreground for Android (use mark on transparent over `#F5C518` background layer)
- `splash.svg` — 1170 × 2532, scalable

---

## 2. Color tokens

```ts
// tokens/color.ts
export const colorLight = {
  bg:        '#F4F1EA',  // paper
  surface:   '#FFFFFF',
  surfaceAlt:'#EDE8DD',
  paper:     '#FBF8EF',  // for receipt-style cards
  ink:       '#1A1A1A',
  inkSoft:   'rgba(26,26,26,0.62)',
  inkFaint:  'rgba(26,26,26,0.30)',
  hairline:  'rgba(26,26,26,0.10)',
  accent:    '#F5C518',
  accentSoft:'#FFE680',
  danger:    '#D7263D',
};

export const colorDark = {
  bg:        '#15140F',
  surface:   '#1F1E18',
  surfaceAlt:'#26241D',
  paper:     '#26241D',
  ink:       '#F4F1EA',
  inkSoft:   'rgba(244,241,234,0.62)',
  inkFaint:  'rgba(244,241,234,0.32)',
  hairline:  'rgba(244,241,234,0.10)',
  accent:    '#F5C518',
  accentSoft:'#FFE680',
  danger:    '#FF6B7E',
};
```

**Alt accents** (exposed in Profile → Theme): Tangerine `#FF5A1F`, Violet `#7C5CFF`, Sap `#16A34A`, Hot Pink `#FF3D7F`. Yellow ships as default.

---

## 3. Typography

| Role        | Family                       | Weight | Notes                                |
|-------------|------------------------------|--------|--------------------------------------|
| UI / body   | **Inter Tight**              | 400/500| All buttons, body, inputs, headings  |
| Display     | **Instrument Serif** italic  | 400    | Logo, hero numerals, accent words    |
| Mono        | **JetBrains Mono**           | 400/500| Action tags, labels, metadata        |

Install in `app.json`:
```json
"plugins": [["expo-font", { "fonts": [
  "node_modules/@expo-google-fonts/inter-tight/InterTight_400Regular.ttf",
  "node_modules/@expo-google-fonts/inter-tight/InterTight_500Medium.ttf",
  "node_modules/@expo-google-fonts/instrument-serif/InstrumentSerif_400Regular_Italic.ttf",
  "node_modules/@expo-google-fonts/jetbrains-mono/JetBrainsMono_500Medium.ttf"
]}]]
```

**Type scale** (px, line-height as multiplier):

| Token        | Size | LH   | LS    | Use                        |
|--------------|------|------|-------|----------------------------|
| display-xl   | 44   | 1.0  | -1.6  | Onboarding hero            |
| display-l    | 30   | 1.1  | -0.8  | Profile hero               |
| display-m    | 26   | 1.1  | -0.6  | Empty-state heading        |
| title        | 24   | 1.2  | -0.6  | Sheet titles               |
| body-l       | 19   | 1.25 | -0.3  | Wish name                  |
| body         | 16   | 1.45 | -0.2  | Buttons, sub copy          |
| body-s       | 15   | 1.45 | -0.2  | Profile rows               |
| caption      | 13   | 1.4  |  0    | Notes                      |
| mono-eyebrow | 11   | 1.0  |  1.6–2| Section labels (uppercase) |
| mono-tag     | 10   | 1.0  |  1.4  | Action tags (uppercase)    |

---

## 4. Spacing & radius

```
space: 4 / 8 / 12 / 16 / 22 / 28 / 44
radius: tag 3, input 12, card 16, sheet 28, mark 24%, pill 999
hairline: 1px @ rgba(0,0,0,0.10)
```

Screen horizontal gutter: **22px** (Apple HIG-compatible, Material-friendly).

---

## 5. Components

### 5.1 ActionTag
Mono, uppercase, 1px ink border, 3px radius, 7×3px padding.
Accepts: `Watch | Read | Do | Buy | <Custom string>` (custom max 12 chars).

### 5.2 WishCard — three metaphors (ship `card` as default; expose a setting)
- **card** — white surface, 16r, hairline border, soft shadow on dark.
- **receipt** — `paper` bg, 2r, hairline ledger lines repeating every 27px.
- **sticker** — surface or accentSoft, 8r, ±1° rotation per card (id-stable), `2px 3px 0` hard shadow.

### 5.3 Wish completed-state — pick ONE on ship; expose as Profile setting
1. **Strikethrough** (default) — `line-through` on name, `inkSoft` color.
2. **Faded** — opacity 0.45.
3. **Stamp** — keep card, add rotated `DONE` stamp top-right in `#D7263D`.
4. **Moved** — split into "Open" + "Done" sections; faded in Done.

### 5.4 Buttons
- **Primary** — accent fill, ink text, 14r, 14×22px, mild shadow `0 8px 24px accent/25`.
- **Ink** — ink fill, bg text. For onboarding & ghosted secondary CTA.
- **Ghost** — transparent, hairline border.
- **Danger** — transparent, 0.3-alpha danger border, danger text.
- **Add a Wish** — special primary, full-width, 18r, monospace `QUICK` label hint right-aligned, black `+` chip in accent color leading.

### 5.5 Bottom sheet
- 28r top corners, 12px drag handle (40×4 hairline).
- Animation: `cubic-bezier(0.2, 0.9, 0.3, 1.1)`, 280ms.
- Uses native UIModalPresentationFormSheet on iOS / BottomSheetModal on Android (`@gorhom/bottom-sheet`).

### 5.6 Long-press menu
450ms hold → menu pops top-right of card, hairline, 14r, items: **Mark complete · Edit · Delete (red)**.
Use `react-native-haptics` selection on open, success on complete, warning on delete.

---

## 6. Screens

| # | Screen        | File reference            | Notes |
|---|---------------|---------------------------|-------|
| 1 | Onboarding    | `OnboardingScreen` × 3    | Optional. Skip top-right. Progress dots at base. |
| 2 | Main          | `MainScreen` + EmptyState | Logo + search + avatar header → Add CTA → "The Bucket" section → list. |
| 3 | Add / Edit    | `AddSheet`                | Bottom sheet. Action chips → text input → primary "BuckIt!" |
| 4 | Profile (auth)| `ProfileScreen guest=false`| Avatar header, stats card, settings rows, log out, delete. |
| 5 | Profile (guest)| `ProfileScreen guest=true`| Yellow promo card, Create / Sign-in CTAs, lightweight stats. |
| 6 | Search        | `SearchScreen`            | Inline input, action filter chips, result list. |

---

## 7. Interactions

- **Add** scroll list inserts at top with `LayoutAnimation.easeInEaseOut`.
- **Long-press** = 450ms; show menu, dim other cards to 0.5.
- **Mark complete** — haptic success, animate `done` → strike (or chosen variant). If "moved", animate transition to Done section.
- **Swipe-to-delete** (right swipe on card) is a future addition; ship long-press first.
- **Pull-to-refresh** is a no-op visual (data is local) but feels right.
- Sheet open/close uses spring physics; do not use linear timing.

---

## 8. Empty state

`MarkSquare` rotated -4°, accentSoft bg → headline `The bucket is empty.` (final word italic serif) → 260px sub copy → ink primary CTA. No illustration.

---

## 9. Accessibility

- Min hit target 44×44pt.
- Body min 13px (notes), but UI uses 15+.
- Strikethrough alone is insufficient for done — pair with reduced contrast OR a `DONE` badge for AA.
- Long-press has a tap-and-hold accessible alternative: tap card → opens detail with same actions inline.

---

## 10. Tech notes for Claude Code / Antigravity

- **React Native + Expo SDK 51+**, TypeScript.
- **State**: Zustand for wishes, persisted via `expo-sqlite` or `AsyncStorage` (start with AsyncStorage).
- **Auth**: optional. Guest mode is the default first-run state; sign-up via Supabase or Clerk if synced storage is needed.
- **Bottom sheet**: `@gorhom/bottom-sheet`.
- **Haptics**: `expo-haptics`.
- **Fonts**: `@expo-google-fonts/{inter-tight, instrument-serif, jetbrains-mono}`.
- **Icons**: don't pull in a heavy set; the design uses 4 svg glyphs (search, +, ←, ×). Inline as components.
- **Theme**: pass through React context; persist `mode` and `accent` selection.

---

## 11. File index

```
handoff/
├── BuckIt Prototype.html       ← interactive prototype (open in browser)
├── DESIGN_SYSTEM.md            ← this file
├── assets/
│   ├── app-icon.svg
│   ├── logo-wordmark.svg
│   ├── logo-combo.svg
│   ├── logo-mark.svg
│   └── splash.svg
├── exports/                    ← flat PNGs of key screens
└── prototype/                  ← prototype source
    ├── ios-frame.jsx
    ├── tweaks-panel.jsx
    ├── screens.jsx
    └── screens-2.jsx
```

---

## 12. Tweaks in the prototype

The prototype exposes these toggles (top-right "Tweaks" button):
- **Mode**: Light / Dark
- **Accent**: 5 options
- **Card metaphor**: Card / Receipt / Sticker
- **Completed treatment**: Strikethrough / Faded / Stamp / Moved-to-section
- **Screen jump**: Main / Profile / Search / Onboarding
- **Empty state** toggle
- **Profile = Guest** toggle

Use these to compare directions before locking the build.
