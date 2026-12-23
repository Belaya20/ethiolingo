# SEMAY LANGUAGES
Offline-first learner application, shared TypeScript diagnostic engine and web administration portal.

## Getting started
1. Install Node.js 22 LTS or a compatible supported version.
2. Run `npm install`.
3. Run `npm run typecheck` and `npm test`.
4. Start the learner app with `npm run dev:learner` or build it with `npm run build:learner`.

## First implementation milestone
- Shared contracts and validation rules in `packages/shared-types/src`.
- Automated contract tests in `tests`.
- React/TypeScript/Vite learner shell with Home, Lessons and Settings screens.
- First-use Amharic and Afaan Oromo selection, stored locally, with an offline-capable web shell and Capacitor Android project.
- Review-gated Fidel/Qubee lesson navigation and local visit tracking.
- No approved Fidel/Qubee lesson pack is included yet; the app reports this instead of displaying unreviewed characters, explanations or audio.

See [`apps/learner-mobile/README.md`](apps/learner-mobile/README.md) for learner app and Android platform commands.

Keep the full RAD/RDD in `docs/` locally or upload them to a **private** repository. Review documents for personal information before committing.
