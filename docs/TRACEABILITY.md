# SEMAY Phase 1 traceability
| Requirement | Code location | Test | Status |
|---|---|---|---|
| FREQ-01 | `apps/learner-mobile/src/App.tsx` first-use language choice | `App.test.tsx` | Phase 1 Amharic and Afaan Oromo selection |
| FREQ-02 | `apps/learner-mobile/src/App.tsx` Home screen | `App.test.tsx` | Local learner shell |
| FREQ-03 | `apps/learner-mobile/src/languagePreference.ts` and Settings screen | `App.test.tsx` | Language preference stored locally |
| FREQ-07, FREQ-09 | `apps/learner-mobile/src/lessonModules.ts` and Fidel order groups in `App.tsx` | `lessonModules.test.ts`, `App.test.tsx` | Validated module flow; approved Amharic lesson data/audio not supplied |
| FREQ-08, FREQ-09 | `apps/learner-mobile/src/lessonModules.ts` and Qubee groups in `App.tsx` | `lessonModules.test.ts`, `App.test.tsx` | Validated letter/digraph flow; approved Afaan Oromo lesson data/audio not supplied |
| FREQ-19 (local visit subset) | `lessonModules.ts` local pack-versioned progress and Lessons/Home summaries | `lessonModules.test.ts`, `App.test.tsx` | Records opened lessons/symbols only; no learning outcomes inferred |
| NFR-03 | `apps/learner-mobile/public/service-worker.js` and Capacitor `webDir` | `tests/service-worker.test.ts` and browser offline smoke test | Cached web shell; bundled Android web assets |
| FREQ-32 | packages/shared-types/src/index.ts graph validation | contracts.test.ts | Starter validation only |
| FREQ-33 | packages/shared-types/src/index.ts mapping validation | contracts.test.ts | Starter validation only |
| FREQ-39 | packages/shared-types/src/index.ts verification validation | contracts.test.ts | Starter validation only |
| FREQ-40 / NFR-18 | packages/shared-types/src/index.ts evidence gate | contracts.test.ts | Starter validation only |
| FREQ-34-38, 41-45 | Not implemented | AT-34 to AT-45 planned | Pending |

Approved language content and audio provenance are required before Fidel/Qubee characters or recordings can be published. Other RAD requirements need mapping during implementation. No diagnostic acceptance tests have been executed.
