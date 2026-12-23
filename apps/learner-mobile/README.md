# SEMAY learner app

Phase 1 learner application built with React, TypeScript, Vite and Capacitor. It
provides an offline-capable application shell, language selection for Amharic
and Afaan Oromo, and Home, Lessons and Settings screens. The selected learning
language and symbol-visit progress are stored on the device.

The lesson flow supports Amharic Fidel families grouped by vowel order and
Afaan Oromo Qubee letter/digraph groups. Bundled content is runtime-validated
for language, approval, independent review, provenance, symbol grouping, and
local-only reviewed audio before it can be shown. Approved lesson bundles and
licensed audio are not present in the repository yet, so both modules
intentionally show an unavailable-content state; no example lesson data is
shipped.

Progress records which lessons and symbols were opened. It does not represent
correctness, learning, or mastery. Bundled approved lesson data is part of the
cached application shell. Reviewed local audio paths are pre-cached when the
approved pack is loaded; the Capacitor Android app also packages local assets
with its web bundle.

Audio-less symbols and failed local recordings display an accessible text
alternative. Audio is never substituted from another symbol.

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
