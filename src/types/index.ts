export type Difficulty = 'Easy' | 'Medium' | 'Hard'

export interface QuestionAnswer {
  rank: number
  answer: string
  aliases?: string[]
}

export interface Question {
  id: string
  title: string
  category: string
  description: string
  metric: string
  difficulty: Difficulty
  source: string
  /** Questions sharing a group offer the same choices in the pick-from-list modal. Defaults to the category. */
  optionGroup?: string
  answers: QuestionAnswer[]
}

export interface Guess {
  text: string
  correct: boolean
  /** Rank of the matched answer when correct. */
  rank?: number
  at: number
}

export type RoundStatus = 'won' | 'lost'

/** A completed, persisted round. Includes a snapshot of the question so history never changes. */
export interface HistoricalRound {
  id: string
  question: Question
  guesses: Guess[]
  correctCount: number
  incorrectCount: number
  status: RoundStatus
  score: number
  startedAt: number
  completedAt: number
  durationMs: number
}

export type ThemeSetting = 'system' | 'light' | 'dark'

export interface Settings {
  theme: ThemeSetting
}
