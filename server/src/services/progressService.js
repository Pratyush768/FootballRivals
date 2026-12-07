import User from '../models/User.js'

const ACHIEVEMENTS = {
  'first-xi': 'First XI',
  'first-win': 'First Blood',
  'perfect-run': 'Perfect Run',
  champion: 'World Champion',
  'high-chem': 'Telepathic XI',
  'legend-stack': 'Legend Stack',
  'penalty-hero': 'Penalty Hero',
}

export async function recordMatchProgress(userId, { lineup, roundResults, wonTournament, isPerfect, isUnbeaten }) {
  const user = await User.findById(userId)
  if (!user) return

  user.stats.gamesPlayed = (user.stats.gamesPlayed || 0) + 1
  if (wonTournament) {
    user.stats.wins = (user.stats.wins || 0) + 1
    user.stats.tournamentsWon = (user.stats.tournamentsWon || 0) + 1
  } else {
    user.stats.losses = (user.stats.losses || 0) + 1
  }
  if (isUnbeaten) user.stats.cleanSheets = (user.stats.cleanSheets || 0) + 1
  if (isPerfect) user.stats.perfectRuns = (user.stats.perfectRuns || 0) + 1

  const unlocked = new Set(user.achievements.map(achievement => achievement.id))
  const candidates = [
    ['first-xi', true],
    ['first-win', roundResults.some(round => round.won)],
    ['perfect-run', isPerfect],
    ['champion', wonTournament],
    ['high-chem', lineup.chemistry >= 80],
    ['legend-stack', lineup.players.filter(player => player.legend).length >= 4],
    ['penalty-hero', roundResults.some(round => round.penalties?.winner === 'home')],
  ]

  for (const [id, earned] of candidates) {
    if (earned && !unlocked.has(id)) {
      user.achievements.push({ id, label: ACHIEVEMENTS[id], unlockedAt: new Date() })
    }
  }

  await user.save()
}
