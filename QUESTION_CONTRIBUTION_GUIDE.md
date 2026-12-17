# Question Contribution Guide

Questions live in `src/data/questions/*.json` (arrays of questions). Any new `*.json` file in that folder is picked up automatically.

## Schema
```json
{
  "id": "geography-largest-countries",
  "title": "Largest Countries by Total Area",
  "category": "Geography",
  "description": "Name the ten largest countries in the world by total area.",
  "metric": "Total area (land plus inland water) in square kilometers",
  "difficulty": "Easy",
  "source": "CIA World Factbook",
  "answers": [
    { "rank": 1, "answer": "Russia", "aliases": ["Russian Federation"] }
  ]
}
```
(`answers` must contain exactly ten entries, ranks 1–10 in order.)

## Rules
1. **Unique `id`**, kebab-case, prefixed by subject.
2. **Exactly ten answers**, `rank` 1–10 in order.
3. **Explicit `metric`** stating what is measured *and the direction* (e.g. "smallest first", "earliest first").
4. **Objective, unambiguous ranking.** Avoid ties inside the top ten and contested or fast-changing rankings; state the data year in the metric or source when it matters.
5. **Cite a `source`** a reviewer can check.
6. **Aliases**: add common alternate names, abbreviations, last names (where unambiguous) and spellings. Case, accents, punctuation, `&`/`and` and a leading "the/a/an" are normalized automatically — don't list those. An alias must never match two different ranks (e.g. don't use "Adams" when two presidents share it).
7. `difficulty` is `Easy`, `Medium` or `Hard`. Players never see or choose it.

## Validate
```bash
npm test
```
`src/data/questions.test.ts` runs `validateQuestions`, which checks ids, answer counts, ranks, required fields and ambiguous aliases.

## Option groups (pick-from-list modal)

The "choose from a list" modal only offers answers relevant to the question. Add an optional
`"optionGroup"` (e.g. `"us-states"`) to questions that share an answer universe. The modal
then lists answers from every question in that group, plus any complete list defined for
the group in `src/data/optionSets.json` (e.g. all 50 states). Questions without a group
(or whose group has fewer than 25 options and no complete list) are padded with answers
from the same category.
