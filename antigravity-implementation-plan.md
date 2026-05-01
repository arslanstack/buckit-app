# BuckIt React Native App Implementation

Implement the complete BuckIt application as specified in `CLAUDE.md`, `DESIGN_SYSTEM.md`, and the prototype design files. The application is an offline-first wishlist app built with React Native, Expo SDK 51, TypeScript, Zustand, and a custom Laravel API.

## User Review Required

- **Navigation Structure**: The `CLAUDE.md` specifies a folder structure with `(tabs)/main.tsx` and `(tabs)/profile.tsx`. However, the design system does not specify a bottom tab bar. Instead, navigation to the profile is triggered by tapping the user avatar in the `main.tsx` header. I plan to use a stack navigator for all screens (hiding the header) and navigate between them manually instead of a visual tab bar, while keeping the folder structure `(tabs)` as a group if desired, or simply moving them to `app/main.tsx` and `app/profile.tsx`. Are you okay with treating `(tabs)` purely as an organizational group without a visual tab bar?
- **Authentication API Sync**: The spec mentions a `POST /wishes/sync` endpoint that takes all local wishes. Does it expect `{ wishes: Wish[] }` or is there a specific payload wrapper? I will assume `{ wishes: Wish[] }` as per `CLAUDE.md`.

## Proposed Changes

### 1. Project Configuration & Dependencies
#### [MODIFY] package.json / app.json
- Install required dependencies: `@gorhom/bottom-sheet`, `react-native-reanimated`, `react-native-gesture-handler`, `expo-haptics`, `expo-font`, `expo-splash-screen`, `@react-native-async-storage/async-storage`, `react-native-svg`, `zustand`, `axios`, `uuid`.
- Update `app.json` with Google fonts via `expo-font` plugin (`InterTight`, `InstrumentSerif`, `JetBrainsMono`).

### 2. Design Tokens
#### [NEW] tokens/color.ts
- Implement light/dark themes and alt accents.
#### [NEW] tokens/typography.ts
- Implement font families and type scale.
#### [NEW] tokens/spacing.ts
- Implement space, radius, and gutter tokens.

### 3. Core Libraries & State
#### [NEW] lib/api.ts
- Axios instance with JWT interceptors.
#### [NEW] lib/auth.ts
- Auth API helpers.
#### [NEW] lib/wishes.ts
- Wishes API CRUD and sync helpers.
#### [NEW] lib/storage.ts
- AsyncStorage wrappers.
#### [NEW] store/useAuthStore.ts, store/useWishStore.ts, store/useThemeStore.ts
- Zustand stores with AsyncStorage persistence.
#### [NEW] hooks/useTheme.ts, hooks/useWishes.ts
- Hooks for theme access and wish mutations with optimistic updates.

### 4. Components
#### [NEW] components/icons/*.tsx
- Inline SVGs: `SearchIcon`, `PlusIcon`, `BackIcon`, `CloseIcon`.
#### [NEW] components/ActionTag.tsx, components/EmptyState.tsx
- Tag components and empty state layout.
#### [NEW] components/WishCard.tsx, components/LongPressMenu.tsx
- Card implementing `card`, `receipt`, `sticker` metaphors, and `strikethrough`, `faded`, `stamp`, `moved` completion states.
- Haptics-enabled long-press menu.
#### [NEW] components/AddSheet.tsx
- `@gorhom/bottom-sheet` component for creating/editing wishes.

### 5. Screens
#### [NEW] app/_layout.tsx
- Root provider, font loading, GestureHandlerRootView.
#### [NEW] app/index.tsx
- Initial routing logic (Onboarding vs Main).
#### [NEW] app/onboarding.tsx
- 3-slide onboarding experience with dynamic art built via RN `View` and transforms.
#### [NEW] app/(tabs)/main.tsx
- Main wishlist screen.
#### [NEW] app/(tabs)/profile.tsx
- Profile and settings screen (Auth/Guest variants).
#### [NEW] app/search.tsx
- Search screen with inline filtering.
#### [NEW] app/auth/login.tsx, app/auth/register.tsx
- Authentication forms.

## Verification Plan

### Automated Tests
- TypeScript compilation check (`tsc`).
- Build application via `npx expo export` to verify compilation.

### Manual Verification
- The user will launch the application in Expo Go or iOS Simulator/Android Emulator.
- Verify onboarding flow completes and sets the onboarded flag.
- Verify wish creation, updating, deletion, and completion toggling works locally.
- Verify long-press triggers the haptics and context menu.
- Verify changing theme settings (mode, accent, card style, completion style) immediately updates the UI.
- Verify guest mode behaves correctly, and logging in attempts to sync with the provided API endpoint.
