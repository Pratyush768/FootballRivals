import { simulateTournament, simulateAIMatch, simulateKnockout, resolveMatchOutcome } from '../src/services/simulateService.js'

describe('simulateTournament()', () => {
  it('returns seven rounds with valid scores and event counts', () => {
    const results = simulateTournament(85)
    expect(results).toHaveLength(7)

    for (const round of results) {
      expect(round.home).toBeGreaterThanOrEqual(0)
      expect(round.home).toBeLessThanOrEqual(9)
      expect(round.away).toBeGreaterThanOrEqual(0)
      expect(round.away).toBeLessThanOrEqual(9)
      expect(round.events).toHaveLength(round.home + round.away)
      expect(round.events.every(event => event.minute >= 1 && event.minute <= 90)).toBe(true)
    }
  })
})

describe('resolveMatchOutcome()', () => {
  it('keeps group-stage draws level without penalties', () => {
    expect(resolveMatchOutcome(1, 1, 'group')).toEqual({ won: false, result: 'draw', penalties: null })
  })

  it('uses the supplied shootout winner to settle a knockout draw', () => {
    const shootout = { home: [1, 1], away: [1, 0], homeScore: 2, awayScore: 1, winner: 'home' }
    expect(resolveMatchOutcome(0, 0, 'knockout', shootout)).toEqual({
      won: true,
      result: 'win',
      penalties: shootout,
    })
  })

  it('does not generate penalties for a knockout with a regulation winner', () => {
    expect(resolveMatchOutcome(2, 1, 'knockout')).toEqual({ won: true, result: 'win', penalties: null })
  })
})

describe('simulateKnockout()', () => {
  it('plays at most five rounds and stops after a loss', () => {
    const result = simulateKnockout(85)
    expect(result.rounds.length).toBeGreaterThanOrEqual(1)
    expect(result.rounds.length).toBeLessThanOrEqual(5)
    if (!result.wonTournament) expect(result.rounds.at(-1).result).toBe('loss')
    else expect(result.rounds).toHaveLength(5)
  })
})

describe('simulateAIMatch()', () => {
  it('returns a single match with events and an outcome', () => {
    const result = simulateAIMatch(85, 80)
    expect(result).toHaveProperty('home')
    expect(result).toHaveProperty('away')
    expect(result).toHaveProperty('events')
    expect(['win', 'loss']).toContain(result.result)
    expect(Array.isArray(result.events)).toBe(true)
  })
})
