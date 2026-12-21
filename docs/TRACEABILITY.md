# SEMAY Phase 1 traceability
| Requirement | Code location | Test | Status |
|---|---|---|---|
| FREQ-01 | `apps/learner-mobile/src/App.tsx` first-use language choice | `App.test.tsx` | Phase 1 Amharic and Afaan Oromo selection |
| FREQ-02 | `apps/learner-mobile/src/App.tsx` Home screen | `App.test.tsx` | Local learner shell |
| FREQ-03 | `apps/learner-mobile/src/languagePreference.ts` and Settings screen | `App.test.tsx` | Language preference stored locally |
| NFR-03 | `apps/learner-mobile/public/service-worker.js` and Capacitor `webDir` | `tests/service-worker.test.ts` and browser offline smoke test | Cached web shell; bundled Android web assets |
| FREQ-32 | packages/shared-types/src/index.ts graph validation | contracts.test.ts | Starter validation only |
| FREQ-33 | packages/shared-types/src/index.ts mapping validation | contracts.test.ts | Starter validation only |
| FREQ-39 | packages/shared-types/src/index.ts verification validation | contracts.test.ts | Starter validation only |
| FREQ-40 / NFR-18 | packages/shared-types/src/index.ts evidence gate | contracts.test.ts | Starter validation only |
| FREQ-34-38, 41-45 | Not implemented | AT-34 to AT-45 planned | Pending |

All other RAD requirements need mapping during implementation. No diagnostic acceptance tests have been executed.
