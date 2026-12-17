import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { loadHistory } from './storage/historyStorage'
import type { Question } from './types'

const names = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo', 'Foxtrot', 'Golf', 'Hotel', 'India', 'Juliet']
const mk = (id: string): Question => ({
  id,
  title: `Title ${id}`,
  category: 'Cat',
  description: `Desc ${id}`,
  metric: `Metric ${id}`,
  difficulty: 'Easy',
  source: 's',
  answers: names.map((n, i) => ({ rank: i + 1, answer: `${n}${id}` })),
})
const pool = [mk('1'), mk('2')]

async function loseRound(user: ReturnType<typeof userEvent.setup>) {
  for (let i = 0; i < 5; i++) await user.type(screen.getByLabelText('Your guess'), `wrong${i}{Enter}`)
}

describe('arcade flow', () => {
  it('HOME → PLAY → GAME starts immediately without category/difficulty choices', async () => {
    const user = userEvent.setup()
    render(<App questions={pool} />)
    expect(screen.queryByText(/difficulty/i)).toBeNull()
    await user.click(screen.getByRole('button', { name: /play/i }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Title/)
    expect(screen.getAllByRole('listitem').filter((li) => li.getAttribute('data-state') === 'empty')).toHaveLength(10)
    expect(screen.getByLabelText(/5 incorrect guesses remaining/)).toBeInTheDocument()
  })

  it('accepts Enter to submit, reveals the ranked position, and shows the metric', async () => {
    const user = userEvent.setup()
    render(<App questions={[pool[0]]} />)
    await user.click(screen.getByRole('button', { name: /play/i }))
    await user.type(screen.getByLabelText('Your guess'), 'echo1{Enter}')
    expect(screen.getByLabelText('Position 5: Echo1')).toBeInTheDocument()
    expect(screen.getByTestId('found-count')).toHaveTextContent('1')
    await user.click(screen.getByRole('button', { name: /ranking info/i }))
    expect(screen.getByText('Metric 1')).toBeInTheDocument()
  })

  it('does not consume attempts on duplicate wrong guesses', async () => {
    const user = userEvent.setup()
    render(<App questions={pool} />)
    await user.click(screen.getByRole('button', { name: /play/i }))
    await user.type(screen.getByLabelText('Your guess'), 'nope{Enter}')
    await user.type(screen.getByLabelText('Your guess'), 'NOPE{Enter}')
    expect(screen.getByLabelText(/4 incorrect guesses remaining/)).toBeInTheDocument()
  })

  it('ends a lost game: reveals all answers, saves the round, and PLAY AGAIN picks a new question', async () => {
    const user = userEvent.setup()
    render(<App questions={pool} />)
    await user.click(screen.getByRole('button', { name: /play/i }))
    const firstTitle = screen.getByRole('heading', { level: 1 }).textContent
    await loseRound(user)

    expect(screen.getAllByRole('listitem').filter((li) => li.getAttribute('data-state') === 'missed')).toHaveLength(10)
    expect(screen.getByLabelText('Your guess')).toBeDisabled()
    const results = screen.getByRole('region', { name: 'Results' })
    expect(within(results).getByText('0/10')).toBeInTheDocument()
    expect(loadHistory()).toHaveLength(1)

    await user.click(screen.getByRole('button', { name: /play again/i }))
    expect(screen.getByRole('heading', { level: 1 }).textContent).not.toBe(firstTitle)
    expect(screen.getByLabelText('Your guess')).toBeEnabled()
  })

  it('lists history on home, opens a read-only round, and clears via a confirmation dialog', async () => {
    const user = userEvent.setup()
    render(<App questions={pool} />)
    await user.click(screen.getByRole('button', { name: /play/i }))
    await loseRound(user)
    await user.click(screen.getByRole('button', { name: /^home$/i }))

    expect(screen.getByText(/0 correct · 5 incorrect · 0% complete/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /loss/i }))
    expect(screen.getByText('Past round', { exact: false })).toBeInTheDocument()
    expect(screen.queryByLabelText('Your guess')).toBeNull()
    expect(screen.getAllByText('wrong0').length).toBeGreaterThan(0)

    await user.click(screen.getByRole('button', { name: /back/i }))
    await user.click(screen.getByRole('button', { name: 'Settings' }))
    await user.click(screen.getByRole('button', { name: /clear historical rounds/i }))
    await user.click(screen.getByRole('button', { name: /cancel/i }))
    expect(loadHistory()).toHaveLength(1)
    await user.click(screen.getByRole('button', { name: /clear historical rounds/i }))
    await user.click(screen.getByRole('button', { name: /^clear history$/i }))
    expect(loadHistory()).toHaveLength(0)
  })

  it('lets the player pick an option from a modal, fill the input, then submit', async () => {
    const user = userEvent.setup()
    render(<App questions={pool} />)
    await user.click(screen.getByRole('button', { name: /play/i }))
    await user.click(screen.getByRole('button', { name: /choose from a list/i }))
    const dialog = screen.getByRole('dialog', { name: /choose an answer/i })
    expect(within(dialog).getAllByRole('button', { name: /^(Alpha|Bravo|Charlie|Delta|Echo|Foxtrot|Golf|Hotel|India|Juliet)[12]$/ })).toHaveLength(10)
    await user.type(within(dialog).getByLabelText('Filter options'), 'bravo')
    const title = screen.getByRole('heading', { level: 1 }).textContent!.replace('Title ', '')
    await user.click(within(dialog).getByRole('button', { name: `Bravo${title}` }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByLabelText('Your guess')).toHaveValue(`Bravo${title}`)
    await user.click(screen.getByRole('button', { name: /submit/i }))
    expect(screen.getByLabelText(`Position 2: Bravo${title}`)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /choose from a list/i }))
    expect(screen.queryByRole('button', { name: `Bravo${title}` })).toBeNull()
  })

  it('shows saved history after a reload (re-render)', async () => {
    const user = userEvent.setup()
    const first = render(<App questions={pool} />)
    await user.click(screen.getByRole('button', { name: /play/i }))
    await loseRound(user)
    first.unmount()
    render(<App questions={pool} />)
    expect(screen.getByRole('button', { name: /loss/i })).toBeInTheDocument()
  })

  it('does not repeat questions until the pool is exhausted', async () => {
    const user = userEvent.setup()
    render(<App questions={pool} />)
    const seen: string[] = []
    await user.click(screen.getByRole('button', { name: /play/i }))
    for (let i = 0; i < 2; i++) {
      seen.push(screen.getByRole('heading', { level: 1 }).textContent!)
      await loseRound(user)
      await user.click(screen.getByRole('button', { name: /play again/i }))
    }
    expect(new Set(seen).size).toBe(2)
  })
})
