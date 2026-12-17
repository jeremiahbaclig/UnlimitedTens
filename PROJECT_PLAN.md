# Project Plan — Top 10 Arcade (Local Edition)

## Vision
A local-first, unlimited top-ten trivia arcade inspired by [Daily Tens](https://dailytens.com/). One primary action: **PLAY**.
Flow: `HOME → PLAY → GAME → RESULTS → PLAY AGAIN`. Historical rounds are reachable from HOME.

## Reference findings (Phase 0)
Daily Tens: one new top-10 list per day (e.g. "Largest States in the US"); the player names all ten before making **5 wrong guesses**, then sees a percentile and can share. Our arcade keeps the core mechanic (ten ranked slots, five mistakes) but replaces the daily cadence with unlimited, automatically selected rounds, and replaces the percentile with local history and statistics. No sharing, no backend.

## Gameplay rules
- Ten ranked slots; a correct guess fills its *actual* rank.
- Five incorrect guesses end the game (loss); ten correct answers win.
- Matching ignores case, accents, punctuation and a leading article, and accepts aliases.
- Duplicate guesses (correct or incorrect) never cost an attempt and are not recorded.
- Score = 100 × correct answers + 50 × unused incorrect guesses (win only).
- Question selection: random among questions not yet played in the current cycle; once all have been played, a new cycle begins (avoiding an immediate repeat).

## Scope
In: React, Vite, TypeScript, Tailwind, Lucide, local JSON questions, localStorage, Vitest, React Testing Library.
Out: backend, accounts, external APIs, category/difficulty selection, filters.

## Data schemas
See [ARCHITECTURE.md](./ARCHITECTURE.md) (`Question`, `HistoricalRound`) and [QUESTION_CONTRIBUTION_GUIDE.md](./QUESTION_CONTRIBUTION_GUIDE.md).

## Phases
0 Discovery · 1 Foundation · 2 Gameplay engine · 3 Unlimited arcade · 4 Historical rounds · 5 Statistics & settings · 6 Polish & QA · 7 Documentation. Progress is tracked in [TASKS.md](./TASKS.md).
