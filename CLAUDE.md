# BuckIt — React Native App (CLAUDE.md)

> Personal wishlist app. "Save it before you forget it."
> React Native + Expo SDK 51+, TypeScript, offline-first, JWT auth.

---

## Project Overview

BuckIt lets users save things they want to Watch, Read, Do, or Buy — before they forget them. Guest mode is the default. Authenticated users get their wishes synced to the backend API.

---

## Tech Stack

- **Framework**: React Native + Expo SDK 51+, TypeScript, Expo Router
- **State**: Zustand, persisted via AsyncStorage
- **Local DB**: AsyncStorage (start here, migrate to expo-sqlite later)
- **Auth**: JWT via custom Laravel API (no Supabase, no Clerk)
- **Bottom sheet**: `@gorhom/bottom-sheet`
- **Haptics**: `expo-haptics`
- **Fonts**: `@expo-google-fonts/inter-tight`, `@expo-google-fonts/instrument-serif`, `@expo-google-fonts/jetbrains-mono`
- **Navigation**: Expo Router (file-based)
- **HTTP**: axios with JWT interceptor for token refresh

---

## Folder Structure

```
app/
  _layout.tsx               ← root layout, theme provider, font loading
  index.tsx                 ← redirect to /main or /onboarding
  onboarding.tsx
  (tabs)/
    main.tsx                ← main screen with wish list
    profile.tsx             ← profile screen (auth + guest variants)
  search.tsx
  auth/
    login.tsx
    register.tsx

components/
  WishCard.tsx
  ActionTag.tsx
  AddSheet.tsx              ← bottom sheet for add/edit
  EmptyState.tsx
  LongPressMenu.tsx
  icons/                    ← inline SVG icon components (Search, Plus, Back, Close)
    SearchIcon.tsx
    PlusIcon.tsx
    BackIcon.tsx
    CloseIcon.tsx

store/
  useWishStore.ts           ← Zustand store for wishes
  useAuthStore.ts           ← Zustand store for auth state
  useThemeStore.ts          ← Zustand store for mode + accent

tokens/
  color.ts                  ← colorLight + colorDark tokens
  typography.ts             ← type scale tokens
  spacing.ts                ← space + radius tokens

lib/
  api.ts                    ← axios instance with base URL + JWT interceptor
  auth.ts                   ← login, register, logout, refresh helpers
  wishes.ts                 ← wishes CRUD + sync API helpers
  storage.ts                ← AsyncStorage helpers

hooks/
  useTheme.ts               ← returns current color tokens based on mode
  useWishes.ts              ← wish operations with optimistic updates

assets/
  design-handoff/           ← DO NOT MODIFY. Reference only.
    assets/
      app-icon.svg
      logo-wordmark.svg
      logo-combo.svg
      logo-mark.svg
      splash.svg
```

---

## Design Tokens

### Colors

```ts
// tokens/color.ts
export const colorLight = {
  bg:         '#F4F1EA',
  surface:    '#FFFFFF',
  surfaceAlt: '#EDE8DD',
  paper:      '#FBF8EF',
  ink:        '#1A1A1A',
  inkSoft:    'rgba(26,26,26,0.62)',
  inkFaint:   'rgba(26,26,26,0.30)',
  hairline:   'rgba(26,26,26,0.10)',
  accent:     '#F5C518',
  accentSoft: '#FFE680',
  danger:     '#D7263D',
};

export const colorDark = {
  bg:         '#15140F',
  surface:    '#1F1E18',
  surfaceAlt: '#26241D',
  paper:      '#26241D',
  ink:        '#F4F1EA',
  inkSoft:    'rgba(244,241,234,0.62)',
  inkFaint:   'rgba(244,241,234,0.32)',
  hairline:   'rgba(244,241,234,0.10)',
  accent:     '#F5C518',
  accentSoft: '#FFE680',
  danger:     '#FF6B7E',
};

export const altAccents = {
  yellow:   '#F5C518', // default
  tangerine:'#FF5A1F',
  violet:   '#7C5CFF',
  sap:      '#16A34A',
  hotpink:  '#FF3D7F',
};
```

### Typography

```ts
// tokens/typography.ts
export const fonts = {
  body:    'InterTight_400Regular',
  bodyMed: 'InterTight_500Medium',
  display: 'InstrumentSerif_400Regular_Italic',
  mono:    'JetBrainsMono_500Medium',
};

export const typeScale = {
  displayXl:  { fontSize: 44, lineHeight: 44,   letterSpacing: -1.6 },
  displayL:   { fontSize: 30, lineHeight: 33,   letterSpacing: -0.8 },
  displayM:   { fontSize: 26, lineHeight: 28.6, letterSpacing: -0.6 },
  title:      { fontSize: 24, lineHeight: 28.8, letterSpacing: -0.6 },
  bodyL:      { fontSize: 19, lineHeight: 23.75,letterSpacing: -0.3 },
  body:       { fontSize: 16, lineHeight: 23.2, letterSpacing: -0.2 },
  bodyS:      { fontSize: 15, lineHeight: 21.75,letterSpacing: -0.2 },
  caption:    { fontSize: 13, lineHeight: 18.2, letterSpacing: 0   },
  monoEyebrow:{ fontSize: 11, lineHeight: 11,   letterSpacing: 1.8 },
  monoTag:    { fontSize: 10, lineHeight: 10,   letterSpacing: 1.4 },
};
```

### Spacing & Radius

```ts
// tokens/spacing.ts
export const space = { xs: 4, sm: 8, md: 12, base: 16, lg: 22, xl: 28, xxl: 44 };
export const radius = { tag: 3, input: 12, card: 16, sheet: 28, pill: 999 };
export const gutter = 22;
```

---

## API

**Base URL**: `https://buckit.tarkib.co.uk/api/v1`

All authenticated requests send `Authorization: Bearer <token>` header.

### Auth Endpoints

```
POST /auth/register     { name, email, password }
POST /auth/login        { email, password }
POST /auth/logout
POST /auth/refresh
GET  /auth/me
```

### Wishes Endpoints

```
GET    /wishes                   → list all wishes for authed user
POST   /wishes                   → { id (client uuid), action, thing, description, status }
PUT    /wishes/:id               → { action, thing, description, status, completed_at }
DELETE /wishes/:id
POST   /wishes/sync              → { wishes: [...] } → bulk upsert, returns all wishes
```

### Response Format

```json
// success
{ "success": true, "data": {}, "message": "..." }

// error
{ "success": false, "message": "...", "errors": {} }
```

### Axios Setup

```ts
// lib/api.ts
import axios from 'axios';
import { useAuthStore } from '../store/useAuthStore';

const api = axios.create({ baseURL: 'https://buckit.tarkib.co.uk/api/v1' });

api.interceptors.request.use(config => {
  const token = useAuthStore.getState().token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  res => res,
  async err => {
    if (err.response?.status === 401) {
      try {
        const { data } = await api.post('/auth/refresh');
        useAuthStore.getState().setToken(data.data.authorization.token);
        err.config.headers.Authorization = `Bearer ${data.data.authorization.token}`;
        return api(err.config);
      } catch {
        useAuthStore.getState().logout();
      }
    }
    return Promise.reject(err);
  }
);

export default api;
```

---

## Data Model

### Wish (local + API)

```ts
interface Wish {
  id: string;           // client-generated UUID (use uuid library or crypto.randomUUID())
  action: string;       // 'watch' | 'read' | 'do' | 'buy' | custom string (max 12 chars)
  thing: string;        // the item name
  description?: string; // optional notes
  status: 'pending' | 'done';
  completed_at: string | null;
  created_at: string;
  synced_at?: string | null; // local only — null means not yet synced
}
```

### Auth State

```ts
interface AuthState {
  token: string | null;
  user: { id: string; name: string; email: string } | null;
  isGuest: boolean;
}
```

---

## Zustand Stores

### useWishStore

```ts
// store/useWishStore.ts
interface WishStore {
  wishes: Wish[];
  addWish: (wish: Wish) => void;
  updateWish: (id: string, updates: Partial<Wish>) => void;
  deleteWish: (id: string) => void;
  markComplete: (id: string) => void;
  setWishes: (wishes: Wish[]) => void;
  getUnsynced: () => Wish[];
}
```

Persist to AsyncStorage under key `@buckit/wishes`.

### useAuthStore

```ts
interface AuthStore {
  token: string | null;
  user: User | null;
  isGuest: boolean;
  setToken: (token: string) => void;
  setUser: (user: User) => void;
  logout: () => void;
}
```

Persist to AsyncStorage under key `@buckit/auth`.

### useThemeStore

```ts
interface ThemeStore {
  mode: 'light' | 'dark';
  accent: keyof typeof altAccents;
  cardStyle: 'card' | 'receipt' | 'sticker';
  completedStyle: 'strikethrough' | 'faded' | 'stamp' | 'moved';
  toggleMode: () => void;
  setAccent: (accent: string) => void;
  setCardStyle: (style: string) => void;
  setCompletedStyle: (style: string) => void;
}
```

Persist to AsyncStorage under key `@buckit/theme`.

---

## Sync Logic

1. Guest users: all data is local only, never touches the API.
2. On login/register: call `POST /wishes/sync` with all local wishes. Replace local wishes with server response.
3. On app foreground (authenticated): call `POST /wishes/sync` with wishes where `synced_at` is null.
4. After any CRUD operation (authenticated): optimistically update local state, then fire API call in background. Mark `synced_at` on success.
5. On logout: clear auth state. Keep local wishes for continuity.

---

## Screens

### 1. Onboarding (`onboarding.tsx`)
- 3 slides, skip button top-right, progress dots at bottom
- Slide 1: hero display-xl text, accent CTA
- Slide 2: feature highlight
- Slide 3: CTA to start as guest or sign up
- After onboarding: set flag in AsyncStorage `@buckit/onboarded`, redirect to main

### 2. Main Screen (`(tabs)/main.tsx`)
- Header: logo-wordmark SVG left, search icon + avatar right
- "Add a Wish" button — full width, accent fill, leading `+` chip, trailing `QUICK` mono hint
- Section label "THE BUCKET" in mono-eyebrow uppercase
- FlatList of WishCards, newest first
- Empty state when no wishes
- Pull-to-refresh (visual only for guest, triggers sync for authenticated)
- New wish inserts at top with LayoutAnimation.easeInEaseOut

### 3. Add / Edit Sheet (`components/AddSheet.tsx`)
- @gorhom/bottom-sheet, 28r top corners, drag handle
- Action chips: Watch / Read / Do / Buy / Custom — pill style, accent when selected
- Text input for "thing" name
- Optional text input for description
- Primary "BuckIt!" button
- Spring animation open/close — no linear timing

### 4. Profile Screen (`(tabs)/profile.tsx`)
- **Authenticated**: avatar initial circle, display-l name, stats card (total wishes, done count), settings rows (Dark mode toggle, Accent picker, Card style, Completed style), Logout (ghost button), Delete Account (danger button)
- **Guest**: yellow promo card "Sync your bucket across devices", Create Account (primary), Sign In (ghost), lightweight stats

### 5. Search Screen (`search.tsx`)
- Inline text input with back arrow
- Action filter chips (All / Watch / Read / Do / Buy)
- Filtered FlatList of WishCards
- No results state

### 6. Auth Screens (`auth/login.tsx`, `auth/register.tsx`)
- Clean minimal forms
- Email + password inputs
- Primary submit button
- Link to toggle between login/register
- On success: store token + user, trigger sync, navigate to main

---

## Components

### WishCard

Props: `wish: Wish`, `cardStyle`, `completedStyle`, `onLongPress`

- card: white surface, 16r, hairline border
- receipt: paper bg, 2r, repeating ledger lines every 27px
- sticker: accentSoft bg, 8r, id-stable ±1° rotation, hard shadow `2px 3px 0 rgba(0,0,0,0.15)`
- completed strikethrough: line-through on thing, inkSoft color
- completed faded: opacity 0.45
- completed stamp: rotated DONE label top-right in danger color
- ActionTag top-left, thing name body-l, description caption below

### ActionTag

Props: `action: string`

Mono font, uppercase, 1px ink border, 3px radius, 7px horizontal / 3px vertical padding.

### LongPressMenu

450ms long press → menu appears top-right of card.
Items: Mark complete, Edit, Delete (danger color).
On open: `Haptics.selectionAsync()`
On complete: `Haptics.notificationAsync(NotificationFeedbackType.Success)`
On delete: `Haptics.notificationAsync(NotificationFeedbackType.Warning)`
Dim all other cards to opacity 0.5 while menu is open.

### EmptyState

`MarkSquare` icon (logo-mark.svg) rotated -4°, accentSoft background circle behind it.
Headline: "The bucket is empty." — last word in InstrumentSerif italic.
Sub copy: 260px max width.
Ink primary CTA button.

### Icons (inline SVG components)

Do not install an icon library. Build four inline components:
- `SearchIcon` — magnifying glass
- `PlusIcon` — plus sign
- `BackIcon` — left arrow
- `CloseIcon` — × mark

Each accepts `size` and `color` props.

---

## Fonts Setup (app.json)

```json
"plugins": [
  ["expo-font", { "fonts": [
    "node_modules/@expo-google-fonts/inter-tight/InterTight_400Regular.ttf",
    "node_modules/@expo-google-fonts/inter-tight/InterTight_500Medium.ttf",
    "node_modules/@expo-google-fonts/instrument-serif/InstrumentSerif_400Regular_Italic.ttf",
    "node_modules/@expo-google-fonts/jetbrains-mono/JetBrainsMono_500Medium.ttf"
  ]}]
]
```

Load fonts in `_layout.tsx` using `useFonts`. Show splash until fonts ready.

---

## Packages to Install

```bash
npx expo install @gorhom/bottom-sheet react-native-reanimated react-native-gesture-handler
npx expo install expo-haptics expo-font expo-splash-screen
npx expo install @react-native-async-storage/async-storage
npx expo install react-native-svg
npm install zustand axios uuid
npm install @expo-google-fonts/inter-tight @expo-google-fonts/instrument-serif @expo-google-fonts/jetbrains-mono
```

---

## Conventions

- TypeScript strict mode — no `any`
- All colors from tokens only — no hardcoded hex anywhere except tokens/color.ts
- All spacing from tokens — no magic numbers
- All fonts from tokens — no hardcoded font family strings outside tokens/typography.ts
- Screens are thin — logic lives in hooks and stores
- API calls only in `lib/` helpers — never directly in components or screens
- UUID generation: `crypto.randomUUID()` or the `uuid` package — never use Math.random()
- No inline styles on components that have a StyleSheet equivalent
- Guest mode is always the default first-run state — never force auth

---

## What NOT to Build

- Push notifications (future phase)
- Swipe-to-delete (future phase — long-press only for now)
- Social sharing or wishlists sharing
- Apple SSO or Google SSO (email/password only)
- Any web/admin interface