// Placeholder simulation — replace runMatch() with a fetch() to your
// real backend later. The { home, away, events } shape is the contract
// the Simulate page relies on.

const ROUNDS = ['Group Stage', 'Group Stage', 'Group Stage', 'Round of 16', 'Quarter-Final', 'Semi-Final', 'Final']

const OPPONENTS = [
  'Germany 1974', 'Brazil 1970', 'Italy 1982', 'France 1998',
  'Argentina 2022', 'Spain 2010', 'England 1966', 'Netherlands 1974',
]

export function simulateTournament(avgRating) {
  return ROUNDS.map((round, i) => {
    const opp = OPPONENTS[i % OPPONENTS.length]
    return { round, opponent: opp, ...runMatch(avgRating) }
  })
}

function runMatch(avgRating) {
  const strength = Math.max(1, (avgRating - 60) / 6)
  const home  = clamp(poissonGoals(strength * 1.1))
  const away  = clamp(poissonGoals(Math.max(0.4, 2.2 - strength)))
  const events = []

  for (let i = 0; i < home; i++) events.push({ minute: rnd(1, 90), side: 'home' })
  for (let i = 0; i < away; i++) events.push({ minute: rnd(1, 90), side: 'away' })
  events.sort((a, b) => a.minute - b.minute)

  return { home, away, events }
}

// ── Knockout Tournament (Play vs AI) ──────────────────────────────────
// Unique mode: Round of 32 → Round of 16 → Quarter-Final → Semi-Final →
// Final. AI opponents get progressively stronger. Draws go to penalties.
// Chemistry (0-100, from DraftContext) gives a small strength bump.

export const KNOCKOUT_ROUNDS = [
  'Round of 32', 'Round of 16', 'Quarter-Final', 'Semi-Final', 'Final',
]

const AI_SQUADS = [
  'Uruguay 1930', 'Italy 1934', 'England 1966', 'Netherlands 1974',
  'Germany 1974', 'Italy 1982', 'Argentina 1986', 'Germany 1990',
  'Brazil 1994', 'France 1998', 'Brazil 2002', 'Italy 2006',
  'Spain 2010', 'Germany 2014', 'France 2018', 'Argentina 2022',
  'Portugal 2016', 'Croatia 2018', 'Belgium 2018', 'England 2022',
  'Netherlands 2022', 'Morocco 2022', 'Senegal 2022', 'Japan 2022',
]

export function simulateKnockout(avgRating, chemistry = 0) {
  const rounds = []
  let eliminated = false
  const opponentPool = [...AI_SQUADS].sort(() => Math.random() - 0.5) // no repeats across rounds

  for (let i = 0; i < KNOCKOUT_ROUNDS.length; i++) {
    if (eliminated) break
    const round = KNOCKOUT_ROUNDS[i]
    const opponent = opponentPool[i % opponentPool.length]
    // AI gets tougher each round
    const oppRating = Math.min(97, 68 + i * 5 + rnd(0, 6))

    const chemBoost   = chemistry / 14 // up to ~+7 rating-equivalent
    const strengthYou = Math.max(1, (avgRating + chemBoost - 60) / 6)
    const strengthAI  = Math.max(1, (oppRating - 60) / 6)

    const home = clamp(poissonGoals(strengthYou * 1.08))
    const away = clamp(poissonGoals(strengthAI))

    const events = []
    for (let g = 0; g < home; g++) events.push({ minute: rnd(1, 90), side: 'home' })
    for (let g = 0; g < away; g++) events.push({ minute: rnd(1, 90), side: 'away' })
    events.sort((a, b) => a.minute - b.minute)

    let penalties = null
    let won = home > away

    if (home === away) {
      // Extra time doesn't change the score (already reflected) — straight to penalties
      const winProb = 0.5 + (avgRating + chemBoost - oppRating) / 300
      const youWinPens = Math.random() < Math.max(0.25, Math.min(0.8, winProb))
      penalties = youWinPens
        ? { home: rnd(4, 5), away: rnd(2, 4) }
        : { home: rnd(2, 4), away: rnd(4, 5) }
      won = youWinPens
    }

    if (!won) eliminated = true

    rounds.push({
      round, opponent, oppRating, home, away, events, penalties,
      result: won ? 'win' : 'loss',
      isFinalWin: won && round === 'Final',
    })
  }

  const wonTournament = rounds.length === KNOCKOUT_ROUNDS.length && rounds.at(-1).result === 'win'
  return { rounds, wonTournament, roundsWon: rounds.filter(r => r.result === 'win').length }
}

function poissonGoals(mean) {
  // Simple approximation: Poisson via uniform random
  let k = 0, p = Math.random()
  const L = Math.exp(-mean)
  let prod = 1
  while (prod > L) { prod *= Math.random(); k++ }
  return k - 1
}

function clamp(n) { return Math.max(0, Math.min(n, 7)) }
function rnd(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min }
