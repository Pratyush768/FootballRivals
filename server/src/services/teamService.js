import mongoose from 'mongoose'
import Squad from '../models/Squad.js'
import { getSquad as getStaticSquad } from '../data/squads.js'

export const FORMATION_SLOTS = {
  '4-3-3': ['GK', 'LB', 'CB1', 'CB2', 'RB', 'CDM', 'CM1', 'CM2', 'LW', 'ST', 'RW'],
  '4-4-2': ['GK', 'LB', 'CB1', 'CB2', 'RB', 'LM', 'CM1', 'CM2', 'RM', 'ST1', 'ST2'],
  '4-2-3-1': ['GK', 'LB', 'CB1', 'CB2', 'RB', 'CDM1', 'CDM2', 'LW', 'CAM', 'RW', 'ST'],
}

const FORMATION_POSITIONS = {
  '4-3-3': { GK: 'GK', LB: 'LB', CB1: 'CB', CB2: 'CB', RB: 'RB', CDM: 'CDM', CM1: 'CM', CM2: 'CM', LW: 'LW', ST: 'ST', RW: 'RW' },
  '4-4-2': { GK: 'GK', LB: 'LB', CB1: 'CB', CB2: 'CB', RB: 'RB', LM: 'LW', CM1: 'CM', CM2: 'CM', RM: 'RW', ST1: 'ST', ST2: 'ST' },
  '4-2-3-1': { GK: 'GK', LB: 'LB', CB1: 'CB', CB2: 'CB', RB: 'RB', CDM1: 'CDM', CDM2: 'CDM', LW: 'LW', CAM: 'CAM', RW: 'RW', ST: 'ST' },
}

export const TACTICS = ['tiki-taka', 'counter', 'total-football', 'catenaccio', 'balanced']

function badRequest(message) {
  const error = new Error(message)
  error.statusCode = 400
  return error
}

async function loadSquad(cupId) {
  if (mongoose.connection.readyState === 1) {
    const squad = await Squad.findOne({ cupId }).lean()
    if (squad) return squad
  }

  const squad = getStaticSquad(cupId)
  return squad ? { cupId, ...squad } : null
}

export async function resolvePlayer(cupId, playerId) {
  if (typeof cupId !== 'string' || typeof playerId !== 'string') {
    throw badRequest('Each pick needs a valid cupId and playerId.')
  }

  const squad = await loadSquad(cupId)
  const player = squad?.players?.find(candidate => candidate.id === playerId)
  if (!player) throw badRequest('A selected player was not found in that World Cup squad.')

  return {
    cupId,
    playerId: player.id,
    name: player.name,
    number: player.number,
    position: player.position,
    rating: player.rating,
    legend: Boolean(player.legend),
    team: squad.team,
    cupYear: squad.year,
    cupFlag: squad.flag,
  }
}

export async function resolveLineup({ slots, formation = '4-3-3' } = {}) {
  const requiredSlots = FORMATION_SLOTS[formation]
  if (!requiredSlots) throw badRequest('Choose a supported formation.')
  if (!Array.isArray(slots) || slots.length !== requiredSlots.length) {
    throw badRequest(`A ${formation} lineup must contain exactly ${requiredSlots.length} players.`)
  }
  if (slots.some(slot => !slot || typeof slot !== 'object' || Array.isArray(slot))) {
    throw badRequest('Each lineup pick must be an object.')
  }

  const submittedSlotIds = slots.map(slot => slot?.slotId)
  if (new Set(submittedSlotIds).size !== requiredSlots.length ||
      requiredSlots.some(slotId => !submittedSlotIds.includes(slotId))) {
    throw badRequest('Lineup slots must match the selected formation exactly.')
  }

  const players = await Promise.all(slots.map(slot => resolvePlayer(slot.cupId, slot.playerId)))
  const playerKeys = players.map(player => `${player.cupId}:${player.playerId}`)
  if (new Set(playerKeys).size !== playerKeys.length) {
    throw badRequest('A player can only be selected once.')
  }

  const mismatchIndex = slots.findIndex((slot, index) => (
    players[index].position !== FORMATION_POSITIONS[formation][slot.slotId]
  ))
  if (mismatchIndex !== -1) {
    throw badRequest(`Players must match the ${FORMATION_POSITIONS[formation][slots[mismatchIndex].slotId]} position of their lineup slot.`)
  }

  const canonicalSlots = slots.map((slot, index) => ({
    slotId: slot.slotId,
    ...players[index],
  }))
  const avgRating = Math.round(players.reduce((sum, player) => sum + player.rating, 0) / players.length)
  const chemistry = calculateChemistry(players)

  return { formation, slots: canonicalSlots, avgRating, chemistry, players }
}

export function calculateChemistry(players) {
  if (players.length < 2) return 0

  const squads = new Map()
  let legends = 0
  for (const player of players) {
    const key = `${player.team}-${player.cupYear}`
    squads.set(key, (squads.get(key) || 0) + 1)
    if (player.legend) legends += 1
  }

  let links = 0
  for (const count of squads.values()) links += count * (count - 1) / 2
  const maxLinks = players.length * (players.length - 1) / 2
  const linkScore = Math.round(links / maxLinks * 70)
  return Math.min(100, linkScore + Math.min(30, legends * 6))
}
