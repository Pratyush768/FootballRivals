// ── Tournament Simulation Engine ──────────────────────────────────────────
// Pure functions — no DB calls, easy to unit test.

const ROUNDS = [
  { id:'group1', label:'Group Stage',   stage:'group'    },
  { id:'group2', label:'Group Stage',   stage:'group'    },
  { id:'group3', label:'Group Stage',   stage:'group'    },
  { id:'r16',    label:'Round of 16',   stage:'knockout' },
  { id:'qf',     label:'Quarter-Final', stage:'knockout' },
  { id:'sf',     label:'Semi-Final',    stage:'knockout' },
  { id:'final',  label:'Final',         stage:'knockout' },
]

const GROUP_OPPS = [
  { name:'Saudi Arabia 2022', flag:'🇸🇦', avgRating:72 },
  { name:'Morocco 2022',      flag:'🇲🇦', avgRating:78 },
  { name:'Ecuador 2022',      flag:'🇪🇨', avgRating:74 },
  { name:'Senegal 2022',      flag:'🇸🇳', avgRating:77 },
  { name:'Mexico 1986',       flag:'🇲🇽', avgRating:76 },
  { name:'Japan 2022',        flag:'🇯🇵', avgRating:75 },
]

const KNOCKOUT_OPPS = [
  { name:'Poland 2022',       flag:'🇵🇱', avgRating:79 },
  { name:'Australia 2022',    flag:'🇦🇺', avgRating:74 },
  { name:'Netherlands 2010',  flag:'🇳🇱', avgRating:86 },
  { name:'Portugal 2016',     flag:'🇵🇹', avgRating:88 },
  { name:'Spain 2010',        flag:'🇪🇸', avgRating:90 },
  { name:'Italy 2006',        flag:'🇮🇹', avgRating:85 },
  { name:'Germany 1974',      flag:'🇩🇪', avgRating:88 },
  { name:'Brazil 1970',       flag:'🇧🇷', avgRating:92 },
]

export function simulateTournament(avgRating, tactic = 'balanced', captainBonus = 0) {
  const att = clampRating(avgRating + captainBonus + tacticBonus(tactic, 'att'))
  const def = clampRating(avgRating +               tacticBonus(tactic, 'def'))

  const groupOpps   = shuffle([...GROUP_OPPS]).slice(0, 3)
  const knockoutOpps = shuffle([...KNOCKOUT_OPPS]).slice(0, 4)
  const allOpps     = [...groupOpps, ...knockoutOpps]

  return ROUNDS.map((round, i) => {
    const opp    = allOpps[i]
    const result = runMatch(att, def, opp.avgRating, round.stage)
    return { ...round, opponent: opp.name, opponentFlag: opp.flag, ...result }
  })
}

export function simulateAIMatch(myRating, aiRating, tactic = 'balanced', captainBonus = 0) {
  const att = clampRating(myRating + captainBonus + tacticBonus(tactic, 'att'))
  const def = clampRating(myRating +               tacticBonus(tactic, 'def'))
  return { ...runMatch(att, def, aiRating, 'knockout'), label: 'AI Match', stage: 'knockout' }
}

// ── Internal helpers ──────────────────────────────────────────────────────

function runMatch(myAtt, myDef, oppRating, stage) {
  const homeGoals = clamp(poissonGoals(goalMean(myAtt, oppRating)))
  const awayGoals = clamp(poissonGoals(goalMean(oppRating, myDef)))

  let penalties = null
  const won = (() => {
    if (stage !== 'knockout') return homeGoals > awayGoals
    if (homeGoals !== awayGoals) return homeGoals > awayGoals
    penalties = simulatePenalties()
    return penalties.winner === 'home'
  })()

  const events = []
  for (let i = 0; i < homeGoals; i++) events.push({ minute: rnd(1, 90), side: 'home' })
  for (let i = 0; i < awayGoals; i++) events.push({ minute: rnd(1, 90), side: 'away' })
  events.sort((a, b) => a.minute - b.minute)

  return { home: homeGoals, away: awayGoals, events, penalties, won }
}

function simulatePenalties() {
  const home = Array.from({ length: 5 }, () => rnd(0, 1))
  const away = Array.from({ length: 5 }, () => rnd(0, 1))
  const hs   = home.reduce((a, b) => a + b, 0)
  const as   = away.reduce((a, b) => a + b, 0)
  return { home, away, homeScore: hs, awayScore: as, winner: hs >= as ? 'home' : 'away' }
}

function tacticBonus(tactic, side) {
  const map = {
    'tiki-taka':      { att: -4, def: 8  },
    'counter':        { att:  6, def: 3  },
    'total-football': { att: 10, def: -6 },
    'catenaccio':     { att: -6, def: 10 },
    'balanced':       { att:  0, def: 0  },
  }
  return map[tactic]?.[side] ?? 0
}

function goalMean(att, def) {
  return Math.max(0.2, 1.4 + (att - def) / 20)
}

function poissonGoals(mean) {
  let k = 0, prod = 1
  const L = Math.exp(-mean)
  while (prod > L) { prod *= Math.random(); k++ }
  return k - 1
}

function clamp(n) { return Math.max(0, Math.min(n, 9)) }
function clampRating(n) { return Math.max(40, Math.min(99, n)) }
function rnd(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min }
function shuffle(arr) { return arr.sort(() => Math.random() - 0.5) }
