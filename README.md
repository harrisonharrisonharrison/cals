# cals

A calorie and nutrient tracker for iPhone.

<p align="center">
  <img src="docs/screenshots/today-dark.png" width="260" alt="Today screen in dark mode: calorie ring, macro bars, and the day's meals" />
  &nbsp;
  <img src="docs/screenshots/paste-preview.png" width="260" alt="Log sheet previewing two foods pasted from Gemini, with portion and meal controls" />
  &nbsp;
  <img src="docs/screenshots/history.png" width="260" alt="History screen: 7-day calorie bar chart and average macros" />
</p>

## How it works

1. Send a photo or a description of what you ate to your LLM.
2. LLM replies with JSON in the app's format: one item per food, with calories, macros, fiber, sugar, sodium, and any micronutrients it can estimate.
3. In cals, tap **+ → Paste from**. The app reads your clipboard and shows a preview. There you can adjust the portion (×0.5 to ×2, or ¼ steps), fix any number, pick the meal and star favorites, then log it.

The parser is forgiving. It handles code fences, chatter around the JSON, smart quotes, trailing commas, and values like `"45g"`.

## Features

<img src="docs/screenshots/micros.png" width="260" align="right" alt="Micronutrients card expanded, showing amounts, % Daily Value and bars" />

- **Daily dashboard:** an animated calorie ring, protein/carbs/fat bars, and fiber, sugar and sodium tiles. Sugar and sodium are tracked against a maximum.
- **Micronutrients with % Daily Value:** amounts against FDA label values, sorted by %DV. Saturated fat and cholesterol are tracked as limits.
- **Meals:** entries are grouped into breakfast, lunch, dinner and snacks. Swipe left to delete (with undo), and tap an entry to edit it.
- **Recent & saved foods:** re-log common foods in one tap, with no Gemini round-trip.
- **History:** 7- and 30-day calorie charts against your goal, plus average macros. Tap a day to open it.
- **Multi-day:** swipe or use the arrows to browse past days and log into them.
- **Sync & offline:** Firebase Firestore with a local cache, so the app works offline and syncs across devices. JSON export/import is available for backups.
- **Installable PWA:** add it to your iPhone home screen for a full-screen app with its own icon.

<br clear="right" />

## Run locally

```sh
npm install
npm run dev
```

With no Firebase config, the app stores data on the current device only, which is handy for trying it out.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm test` | Run unit tests (parser, nutrition math, face states) |
| `npm run build` | Type-check and build for production |
| `npm run deploy` | Build and deploy to Firebase Hosting with Firestore rules |
| `node scripts/make-icons.mjs` | Regenerate app icons and the HUD face from `public/face.png` |

## Turn on cloud sync (free)

1. Create a project at https://console.firebase.google.com (the Spark plan is free).
2. **Build → Authentication → Sign-in method:** enable **Email/Password**.
3. **Build → Firestore Database → Create database** (production mode).
4. **Project settings → Your apps → Web app (`</>`):** copy the config values into `.env.local`, using `.env.example` as the template.
5. Run `npm i -g firebase-tools && firebase login && firebase use --add` and pick your project.
6. Run `npm run deploy` to publish the site and the security rules. You'll get a `https://<project>.web.app` URL.

## Install on iPhone

Open the `.web.app` URL in Safari, tap **Share → Add to Home Screen**, then launch it from the home screen icon.

## Set up the Gemini Gem

In the app, go to **Settings → Gemini setup → Copy instructions**. Then at gemini.google.com go to **Gems → New Gem**, paste the instructions, and save. From then on, send that Gem a photo and copy its reply.

The instructions are generated from the app's schema (`src/lib/schema.ts`), so the Gem and the app always agree on the format.

## Backups

**Settings → Export** saves a JSON file (on iOS, the share sheet lets you save it to Files). **Import** merges a backup file back in.

## Tech

React 19, Vite, TypeScript, Tailwind CSS v4, Motion, Zod, Firebase (Auth + Firestore), and vite-plugin-pwa. See [CLAUDE.md](CLAUDE.md) for the code layout and conventions.
