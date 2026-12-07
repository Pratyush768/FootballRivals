import { resolveLineup } from '../src/services/teamService.js'

const slotIds = ['GK', 'LB', 'CB1', 'CB2', 'RB', 'CDM', 'CM1', 'CM2', 'LW', 'ST', 'RW']
const playerPicks = [
  { cupId: 'br1970', playerId: 'p1' },
  { cupId: 'br1970', playerId: 'p5' },
  { cupId: 'br1970', playerId: 'p3' },
  { cupId: 'br1970', playerId: 'p4' },
  { cupId: 'br1970', playerId: 'p2' },
  { cupId: 'it1982', playerId: 'p87' },
  { cupId: 'br1970', playerId: 'p6' },
  { cupId: 'br1970', playerId: 'p7' },
  { cupId: 'br1970', playerId: 'p8' },
  { cupId: 'br1970', playerId: 'p10' },
  { cupId: 'br1970', playerId: 'p9' },
]
const playerIds = playerPicks.map(pick => pick.playerId)

function makeLineup(ids = playerIds) {
  return {
    formation: '4-3-3',
    slots: slotIds.map((slotId, index) => ({
      slotId,
      cupId: playerPicks[index].cupId,
      playerId: ids[index],
      rating: 1,
      name: 'Client supplied name',
    })),
  }
}

describe('resolveLineup()', () => {
  it('loads trusted player fields and computes rating from the squad catalog', async () => {
    const lineup = await resolveLineup(makeLineup())
    expect(lineup.slots[0]).toMatchObject({ playerId: 'p1', name: 'Félix', rating: 78, cupId: 'br1970' })
    expect(lineup.avgRating).toBe(84)
    expect(lineup.slots[0].name).not.toBe('Client supplied name')
  })

  it('rejects duplicate players', async () => {
    const ids = [...playerIds]
    ids[1] = ids[0]
    await expect(resolveLineup(makeLineup(ids))).rejects.toThrow('A player can only be selected once.')
  })

  it('rejects slots that do not match the selected formation', async () => {
    const lineup = makeLineup()
    lineup.slots[0].slotId = 'UNKNOWN'
    await expect(resolveLineup(lineup)).rejects.toThrow('Lineup slots must match the selected formation exactly.')
  })

  it('rejects players that are not in the requested squad', async () => {
    const lineup = makeLineup()
    lineup.slots[0].playerId = 'missing-player'
    await expect(resolveLineup(lineup)).rejects.toThrow('A selected player was not found in that World Cup squad.')
  })

  it('rejects a striker assigned outside a striker position', async () => {
    const lineup = makeLineup()
    lineup.slots[0].cupId = 'it1982'
    lineup.slots[0].playerId = 'p89'
    await expect(resolveLineup(lineup)).rejects.toThrow('Players must match the GK position of their lineup slot.')
  })
})
