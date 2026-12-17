# Top 10 Arcade

An unlimited, local-first top-ten trivia arcade inspired by [Daily Tens](https://dailytens.com/). Press **PLAY**, name all ten ranked answers before making five mistakes, then play again — forever. No account, no backend, works offline.

## Features
- One-click PLAY with automatic question selection (no category or difficulty picking)
- Ten ranked slots, five-mistake limit, alias-aware case-insensitive matching
- Completed rounds saved automatically; browse read-only past rounds from Home
- Derived statistics, light/dark/system themes, versioned `localStorage`
- 52 questions across geography, history, sports, entertainment, science, technology, food and general knowledge

## Quick start
```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit + component tests
npm run build      # production build in dist/
npm run preview    # serve the build locally
```
See [INSTALLATION.md](./INSTALLATION.md). Design docs: [PROJECT_PLAN.md](./PROJECT_PLAN.md), [ARCHITECTURE.md](./ARCHITECTURE.md), [TASKS.md](./TASKS.md). Adding questions: [QUESTION_CONTRIBUTION_GUIDE.md](./QUESTION_CONTRIBUTION_GUIDE.md).

## How to play
Type an answer and press Enter. Correct answers fill their true rank. Five wrong guesses end the round; duplicates are free. Score = 100 per correct answer, plus 50 per unused guess if you find all ten.
