# Tasks

## Phase 0 — Discovery and architecture ✅
- [x] Inspect reference site and document mechanics
- [x] Define architecture and schemas
- [x] PROJECT_PLAN.md, ARCHITECTURE.md, TASKS.md

## Phase 1 — Foundation ✅
- [x] Vite + React + TypeScript, Tailwind v4, Lucide, Vitest + RTL
- [x] Reusable components (AnswerSlot, GameBoard, GuessInput, GameHeader, HistoricalRound)
- [x] Home, gameplay, and history layouts; responsive navigation

## Phase 2 — Gameplay engine ✅
- [x] Answer matcher with aliases
- [x] Guess validation, duplicates, five-mistake limit, win/loss
- [x] Unit tests (`src/engine/engine.test.ts`)

## Phase 3 — Unlimited arcade ✅
- [x] PLAY starts a round immediately; automatic selection; no repeats until pool exhausted
- [x] PLAY AGAIN; unique session IDs

## Phase 4 — Historical rounds ✅
- [x] Auto-save, reverse-chronological list, read-only detail view
- [x] Clear history with confirmation; persistence tests

## Phase 5 — Statistics and settings ✅
- [x] Derived statistics page and home summary
- [x] Theme setting (system/light/dark)
- [x] Versioned storage and corruption handling

## Phase 6 — Polish and QA ✅ (see notes)
- [x] Transitions (pop-in, shake, fade), reduced-motion support
- [x] Keyboard flow: Enter submits, input auto-focused, PLAY AGAIN focused on completion, Esc closes dialogs
- [x] All tests pass, production build succeeds, lint clean
- [x] Offline: no network requests in source or build output
- [ ] Manual cross-browser/screen-reader pass (not performed)

## Phase 7 — Documentation ✅
- [x] README.md, INSTALLATION.md, QUESTION_CONTRIBUTION_GUIDE.md

## Known issues / future work
- Question data was compiled from well-established references, but ranked lists with a time component (e.g. populations, MLB records) can change. Every question needs a human fact-check before being treated as "verified"; sources are recorded per question.
- Food & Drink has only one question; more are welcome.
- A service worker is not included: the app is fully static and works offline when served locally (`npm run preview`) or from any static host that is reachable.
