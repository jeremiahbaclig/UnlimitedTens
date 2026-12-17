# Architecture

```
src/
  App.tsx                 view state (home | game | round | stats | settings), history + settings state
  pages/                  Home, Game, HistoricalResults, Statistics, Settings
  components/             GameBoard, AnswerSlot, GuessInput, GameHeader, HistoricalRound,
                          ResultsSummary, ConfirmDialog
  engine/                 pure logic (no React, no storage)
    answerMatcher.ts      normalize() + matchGuess() with aliases
    gameEngine.ts         createGame, submitGuess, getStatus, computeScore, toHistoricalRound
    questionSelector.ts   random selection avoiding played questions per cycle
    stats.ts              computeStats(history) — statistics are derived, never stored
  storage/                versionedStorage (envelope + corruption handling), historyStorage, settingsStorage
  data/
    questions/*.json      question database, one file per subject area
    index.ts              loads all JSON, exports `questions` and `validateQuestions`
  types/index.ts          shared types
  utils/format.ts         date/time/percent formatting
```

## Key decisions
- **No router.** The app has five screens and one primary flow; view state in `App` is enough. Game state lives in `Game` and is lost on reload (only completed rounds are persisted).
- **Pure engine.** `submitGuess` returns a new immutable `GameState` plus a result (`correct | incorrect | duplicate | empty | finished`). Win/loss is *derived* from the guesses.
- **History is the source of truth.** Played questions (for selection) and all statistics are derived from saved rounds.
- **Snapshot on save.** Each `HistoricalRound` embeds the full question, so editing the question database never changes past results. Historical screens are read-only by construction (no input component rendered).
- **Versioned storage.** Every key stores `{ version, data }`. Corrupted JSON or an unknown version is moved to `<key>.corrupt` and treated as empty; invalid individual rounds are dropped on load.
- **Offline.** No network calls; the build is static (`base: './'`).

## Schemas
```ts
Question { id, title, category, description, metric, difficulty: 'Easy'|'Medium'|'Hard', source,
           answers: { rank: 1..10, answer, aliases?: string[] }[10] }

HistoricalRound { id /* session id */, question /* snapshot */, guesses: { text, correct, rank?, at }[],
                  correctCount, incorrectCount, status: 'won'|'lost', score,
                  startedAt, completedAt, durationMs }

localStorage:
  top10arcade.history   { version: 1, data: HistoricalRound[] }
  top10arcade.settings  { version: 1, data: { theme: 'system'|'light'|'dark' } }
```

## Option scoping

`engine/optionPool.ts` builds the picker list from the question's own answers plus the list in
`data/optionSets.json` for its id or `optionGroup` (up to 50 valid candidates). It never borrows
answers from other questions. Guessed answers are excluded; the list is sorted alphabetically.

## Resumable rounds

Every round is written to `top10arcade.active` as soon as it starts and after each guess
(`saveActive` in `storage/historyStorage.ts`). Home lists these as "Resume" entries above completed
history; opening one restores the exact game. On win/loss the entry moves to `top10arcade.history`.
In-progress rounds are excluded from statistics but count as "played" for question selection.
