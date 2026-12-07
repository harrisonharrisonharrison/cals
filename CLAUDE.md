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
lib/        pure logic: schema (zod, DAILY_VALUES), parse, nutrition math (percentDV), hurt.ts
            (calorie % → face damage state), trackers.ts (water/gummy taps, FIBER_GUMMY nutrients), Gemini prompt. No React, no styling.
data/       storage: Repo interface + firestoreRepo / localRepo, DataProvider (auth + repo choice).
hooks/      one hook per screen's data (useDay, useHistory, useQuickAdd, useLogItems, useGoals,
            useTodayCalories, useBackup, useClipboardPaste, useAuthForm). Return plain data + actions. No JSX.
styles/     tokens.css (all colors, gradients, gloss, radii, shadows, fonts) + motion.ts (springs, press, fadeUp).
            index.css holds the gloss kit: .panel (glossy card), .gel + .gel-accent/.gel-neutral/.gel-ink
            (gel buttons/pills), .well (recessed track/input), .title / .label-caps / .shine-text (type).
components/ui/  dumb primitives (Ring, ProgressBar, BottomSheet, SwipeRow, Segmented, Button,
                AnimatedNumber, Toast). Props in, JSX out, no data access.
components/     feature components (DailySummary, MicrosCard, MealList, LogSheet, ItemEditor, EntrySheet,
                TabBar = dock with the raised face portrait, FaceHud = hurt-face effect).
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
- Firestore: `users/{uid}/entries/{id}`, `users/{uid}/favorites/{id}`, `users/{uid}/settings/goals`, `users/{uid}/days/{date}` (`{ water, gummies, date }`). Rules are in `firestore.rules`.
- Each item has two independent Gemini ratings: `portion_confidence` (how much was eaten) and `nutrition_confidence` (nutrient values for that amount). The schema also accepts a nested `confidence: { portion, nutrition }` and keeps v1's single `confidence` for old entries. They're shown by `components/ConfidenceBadges.tsx`.
- Stored entry nutrients already have the portion `multiplier` applied. `entryToItem()` reverses it.
- Water/gummy trackers (`components/DailyTrackers.tsx`, under MicrosCard): each tap fills the next icon, and tapping a lit icon removes one. One gummy is 1/3 of the 3-gummy label serving (`lib/trackers.ts`). `useDay` and `useHistory` add the gummies into the day's totals, so they count toward calories and the face HUD. Water has no nutrients.
- Firestore writes are deliberately not awaited, so they apply locally at once and sync when online.

## PWA updates
- `src/pwa.ts` registers the service worker through `virtual:pwa-register`. It checks for a new version when the app returns to the foreground and every 30 min, and the page reloads into it automatically (`registerType: 'autoUpdate'`). Settings → App shows the build time and has a "Check for updates" button (`hooks/useAppUpdate.ts`).
- Keep `injectRegister` at its default `'auto'`. In this vite-plugin-pwa version, that's what enables `skipWaiting` + `clientsClaim`.
- Code updates never need the home-screen icon re-added. Only a changed icon does, because iOS caches it at install.

## Face HUD
- `lib/hurt.ts` maps today's calories ÷ goal to `{ kind: hungry | fueled | stuffed, level 0–4, label }`. It works like a health bar: hurt when hungry, healthy at 90–110% of goal, hurt again when well over.
- `FaceHud` layers effects over `/face-hud.png`. Overlays are clipped to the face with a CSS mask of the same image. Landmark coordinates (eyes and cheeks, in a 0–100 viewBox) are constants at the top of the file. Re-check them if `face.png` changes.
