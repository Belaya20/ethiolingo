# SEMAY learner app

Phase 1 learner application built with React, TypeScript, Vite and Capacitor. It
provides an offline-capable application shell, language selection for Amharic
and Afaan Oromo, and Home, Lessons and Settings screens. The selected learning
language is stored on the device.

No reviewed lesson pack is included yet, so the Lessons screen shows an honest
empty state rather than unpublished or invented language content.

## Development

From the repository root:

```sh
npm install
npm run dev:learner
npm run build:learner
npm run typecheck
npm test
```

Vite serves the shell locally. Its service worker caches the built application
shell and its assets after the first successful visit, allowing subsequent
visits to work offline. Capacitor packages the same built assets locally for
offline use in the Android app.

After a web build, update the Android project’s bundled assets with:

```sh
npm run cap:sync
```

The Android project is checked in. If it is absent in a fresh setup, generate
it with `npm run cap:add:android`.

Android builds require the Android SDK and a configured Java environment.
