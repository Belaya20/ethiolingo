# SEMAY Phase 1 baseline (proposed implementation contract)
Sources: SEMAY RAD and RDD implementation handoff review copies. The academic documents are review candidates; this file is an engineering interpretation pending team confirmation.

## Phase 1
- Learning languages: Amharic (`am`) and Afaan Oromo (`om`). Interface language: English initially.
- Amharic Fidel, starter words and a bounded teacher-reviewed sentence set; Afaan Oromo Qubee and reviewed example words.
- Offline packs, local progress and diagnostic learning; no learner account required.
- Knowledge components and reviewed item-skill mappings, probabilistic learner estimates, reliable evidence gate, targeted probes, interventions and distinct verification.
- Staff login, role restrictions, author/reviewer separation, validated versioned content packs.

## Deferred
- Phase 2: learner accounts, sync, flashcards, feedback and expanded content audit.
- Phase 3: dictionary, analytics, additional language expansion and advanced assessment.

## Invariants
1. No cross-language skill mapping or prerequisite link.
2. No missing prerequisite or cycles in an approved graph.
3. No negative or positive mastery update from invalid/uncertain evidence.
4. A verification item must be approved and distinct from the practice item.
5. Published packs must pass content provenance, answer-key, language and reviewer checks.
6. Diagnostic decisions and events record content/model versions for replay.

## Scope of this starter
Types, pure validation helpers and tests only. No Bayesian calibration, verified content corpus, database migration execution, or Android APK is claimed.
