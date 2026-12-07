// Browser-only simulation. No API or database is needed to play.
const QUICK_ROUNDS = [
  { id: 'group-1', label: 'Group Stage', stage: 'group' },
  { id: 'group-2', label: 'Group Stage', stage: 'group' },
  { id: 'group-3', label: 'Group Stage', stage: 'group' },
  { id: 'r16', label: 'Round of 16', stage: 'knockout' },
  { id: 'qf', label: 'Quarter-Final', stage: 'knockout' },
  { id: 'sf', label: 'Semi-Final', stage: 'knockout' },
  { id: 'final', label: 'Final', stage: 'knockout' },
]

const OPPONENTS = [
  'Germany 1974', 'Brazil 1970', 'Italy 1982', 'France 1998',
  'Argentina 2022', 'Spain 2010', 'England 1966', 'Netherlands 1974',
]

export function simulateTournament(avgRating, chemistry = 0) {
  const opponents = shuffle([...OPPONENTS])
  return QUICK_ROUNDS.map((round, index) => {
    const opponent = opponents[index % opponents.length]
    const strength = Math.max(1, (avgRating + chemistry / 14 - 60) / 6)
    const home = clamp(poissonGoals(strength * 1.1))
    const away = clamp(poissonGoals(Math.max(0.4, 2.2 - strength)))
    const events = makeEvents(home, away)
    let penalties = null
    let won = home > away

    if (round.stage === 'knockout' && home === away) {
      penalties = makePenalties()
      won = penalties.home > penalties.away
    }

    return {
      ...round,
      opponent,
      home,
      away,
      events,
      penalties,
      won,
      result: home === away && round.stage === 'group' ? 'draw' : won ? 'win' : 'loss',
    }
  })
}

function makeEvents(home, away) {
  const events = []
  for (let i = 0; i < home; i++) events.push({ minute: rnd(1, 90), side: 'home' })
  for (let i = 0; i < away; i++) events.push({ minute: rnd(1, 90), side: 'away' })
  events.sort((a, b) => a.minute - b.minute)
  return events
}

function makePenalties() {
  const home = rnd(2, 5)
  let away = rnd(2, 5)
  if (home === away) away = away === 5 ? 4 : away + 1
  return { home, away }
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
  const opponentPool = shuffle([...AI_SQUADS])

  for (let i = 0; i < KNOCKOUT_ROUNDS.length; i++) {
    const round = KNOCKOUT_ROUNDS[i]
    const opponent = opponentPool[i % opponentPool.length]
    // AI gets tougher each round
    const oppRating = Math.min(97, 68 + i * 5 + rnd(0, 6))

    const chemBoost   = chemistry / 14 // up to ~+7 rating-equivalent
    const strengthYou = Math.max(1, (avgRating + chemBoost - 60) / 6)
    const strengthAI  = Math.max(1, (oppRating - 60) / 6)

    const home = clamp(poissonGoals(strengthYou * 1.08))
    const away = clamp(poissonGoals(strengthAI))

    const events = makeEvents(home, away)

    let penalties = null
    let won = home > away

    if (home === away) {
      // Extra time doesn't change the score (already reflected) — straight to penalties
      const winProb = 0.5 + (avgRating + chemBoost - oppRating) / 300
      const youWinPens = Math.random() < Math.max(0.25, Math.min(0.8, winProb))
      penalties = youWinPens
        ? { home: rnd(4, 5), away: rnd(2, 3) }
        : { home: rnd(2, 3), away: rnd(4, 5) }
      won = youWinPens
    }

    rounds.push({
      round,
      label: round,
      opponent,
      oppRating,
      home,
      away,
      events,
      penalties,
      won,
      result: won ? 'win' : 'loss',
      isFinalWin: won && round === 'Final',
    })

    if (!won) break
  }

  const wonTournament = rounds.length === KNOCKOUT_ROUNDS.length && rounds.at(-1).result === 'win'
  return { rounds, wonTournament, roundsWon: rounds.filter(r => r.result === 'win').length }
}

function poissonGoals(mean) {
  let k = 0
  const L = Math.exp(-mean)
  let prod = 1
  while (prod > L) { prod *= Math.random(); k++ }
  return k - 1
}

function clamp(n) { return Math.max(0, Math.min(n, 7)) }
function rnd(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min }
function shuffle(values) { return values.sort(() => Math.random() - 0.5) }
