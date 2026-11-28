# cals — calorie tracker PWA

Food is logged by pasting nutrition JSON from a Gemini Gem (no AI API calls). React 19 + Vite + TypeScript, Tailwind v4, `motion` for animation, Firebase (Firestore + email auth) for sync, `vite-plugin-pwa`. Primary target: iPhone, installed to the home screen.

Look: a late-2000s glossy console dashboard. Gel buttons, chrome bevels, shine streaks, a red accent, and serif type (Playfair Display for display text, Source Serif 4 for body, both self-hosted with `@fontsource-variable`).

## Commands
- `npm run dev`: dev server. With no `.env.local`, the app runs in device-only mode (localStorage, no sign-in).
- `npm test`: vitest (parser + nutrition math)
- `npm run build`: type check + production build
- `npm run deploy`: build + `firebase deploy` (hosting + Firestore rules)
- `node scripts/make-icons.mjs`: regenerate the app icons and `public/face-hud.png` from `public/face.png` (needs `sharp`)

## Layering rules (keep redesigns cheap)
```
lib/        pure logic: schema (zod, DAILY_VALUES), parse, nutrition math (percentDV), Gemini prompt. No React, no styling.
data/       storage: Repo interface + firestoreRepo / localRepo, DataProvider (auth + repo choice).
hooks/      one hook per screen's data (useDay, useHistory, useQuickAdd, useLogItems, useGoals,
            useBackup, useClipboardPaste, useAuthForm). Return plain data + actions. No JSX.
styles/     tokens.css (all colors, gradients, gloss, radii, shadows, fonts) + motion.ts (springs, press, fadeUp).
            index.css holds the gloss kit: .panel (glossy card), .gel + .gel-accent/.gel-neutral/.gel-ink
            (gel buttons/pills), .well (recessed track/input), .title / .label-caps / .shine-text (type).
components/ui/  dumb primitives (Ring, ProgressBar, BottomSheet, SwipeRow, Segmented, Button,
                AnimatedNumber, Toast). Props in, JSX out, no data access.
components/     feature components (DailySummary, MealList, LogSheet, ItemEditor, EntrySheet, TabBar…).
pages/          Today, History, Settings, Login. Compose hooks + components.
```
- UI code never imports `firebase/*` or touches localStorage. It goes through hooks, which go through `Repo`.
- Use the gloss kit classes for surfaces rather than one-off gradients.
- Never hardcode colors. Use the token utilities (`bg-surface`, `text-ink-2`, `bg-accent`) or `var(--protein)` and similar. Nutrient colors and labels for the UI are in `components/nutrients.ts`.
- A restyle (palette, roundness, feel) means editing `styles/tokens.css` and `styles/motion.ts` first.
- A redesign replaces files in `components/` and `pages/`. Delete the old components in the same change, and don't leave `OldX.tsx` copies around. `lib/`, `data/` and `hooks/` should not need to change. Run `npm test`.

## Data
- Gemini JSON schema: `src/lib/schema.ts` (single source of truth). `GEMINI_GEM_INSTRUCTIONS` in `lib/geminiPrompt.ts` is generated from it. Bump `SCHEMA_VERSION` when changing required fields.
- The parser (`lib/parse.ts`) tolerates code fences, surrounding prose, smart quotes, trailing commas, "45g" strings, a bare item or an array, and drops invalid optional fields instead of failing.
- Firestore: `users/{uid}/entries/{id}`, `users/{uid}/favorites/{id}`, `users/{uid}/settings/goals`. Rules are in `firestore.rules`.
- Stored entry nutrients already have the portion `multiplier` applied. `entryToItem()` reverses it.
- Firestore writes are deliberately not awaited, so they apply locally at once and sync when online.
