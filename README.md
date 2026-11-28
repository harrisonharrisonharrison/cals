# cals

A calorie and nutrient tracker that runs on free tiers. Photograph or describe a meal to a Gemini Gem, copy the JSON it replies with, then tap **+ → Paste from Gemini**.

## Run locally
```sh
npm install
npm run dev
```
With no Firebase config, the app stores data on the current device only. That's useful for trying it out.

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

## Backups
**Settings → Export** saves a JSON file (on iOS, the share sheet lets you save it to Files). **Import** merges a backup file back in.
