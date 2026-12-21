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
- No reviewed lesson pack is included; the Lessons screen clearly reports that reviewed lessons are not yet available.

See [`apps/learner-mobile/README.md`](apps/learner-mobile/README.md) for learner app and Android platform commands.

Keep the full RAD/RDD in `docs/` locally or upload them to a **private** repository. Review documents for personal information before committing.
