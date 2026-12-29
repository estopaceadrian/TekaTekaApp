import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  cartesianDistanceMeters,
  collapsePins,
  findDuplicatePin,
  listNearbyPins,
} from './duplicates.ts'
import type { SharedPin } from './types.ts'

const nightA: SharedPin = {
  id: 'night-a',
  category: 'market',
  title: 'Night market 1798382905820',
  details: 'Saved from the browser scenario.',
  lat: 16.065970147679526,
  lng: 120.35266041755678,
  createdAt: '2026-12-27T14:48:25.868Z',
  imageUrl: null,
  authorUsername: null,
  commentsClosed: false,
  authorId: null,
  score: 3,
}

const nightB: SharedPin = {
  ...nightA,
  id: 'night-b',
  title: 'Night market 1798382987768',
  lat: 16.066196963311352,
  lng: 120.35200595855714,
  createdAt: '2026-12-27T14:49:47.815Z',
}

const nightC: SharedPin = {
  ...nightA,
  id: 'night-c',
  title: 'nightmarket',
  lat: 16.066712452421964,
  lng: 120.3517270088196,
  createdAt: '2026-12-27T14:51:18.713Z',
}

describe('cartesian area', () => {
  it('keeps the Dagupan night market pins inside one 200 m area', () => {
    assert.ok(cartesianDistanceMeters(nightA, nightB) < 200)
    assert.ok(cartesianDistanceMeters(nightB, nightC) < 200)
    assert.ok(cartesianDistanceMeters(nightA, nightC) < 200)
  })
})

describe('findDuplicatePin', () => {
  it('flags nightmarket in the same cartesian area', () => {
    const duplicate = findDuplicatePin(
      { title: 'Night market', lat: 16.0674, lng: 120.3528 },
      [nightA, nightB, nightC],
    )
    assert.ok(duplicate)
    assert.equal(duplicate?.reason, 'title')
  })

  it('flags another pin at the same location', () => {
    const duplicate = findDuplicatePin(
      { title: 'Harbor lamp', lat: nightA.lat, lng: nightA.lng },
      [nightA],
    )
    assert.equal(duplicate?.reason, 'location')
  })

  it('does not treat empty place names as the same title', () => {
    const duplicate = findDuplicatePin(
      { title: '🙂', lat: nightA.lat + 0.0004, lng: nightA.lng },
      [{ ...nightA, title: '123' }],
    )
    assert.equal(duplicate, null)
  })
})

describe('collapsePins', () => {
  it('keeps one night market item for the same area', () => {
    const collapsed = collapsePins([nightC, nightB, nightA])
    assert.deepEqual(
      collapsed.map((pin) => pin.id),
      ['night-a'],
    )
  })

  it('keeps nearby pins whose titles have no place name', () => {
    const digits: SharedPin = {
      ...nightA,
      id: 'digits',
      title: '123',
    }
    const emoji: SharedPin = {
      ...nightA,
      id: 'emoji',
      title: '🙂',
      lat: nightA.lat + 0.0004,
    }
    const collapsed = collapsePins([digits, emoji])
    assert.deepEqual(
      collapsed.map((pin) => pin.id).sort(),
      ['digits', 'emoji'],
    )
  })
})

describe('listNearbyPins', () => {
  it('returns nearby pins closest first', () => {
    const nearby = listNearbyPins({ lat: nightA.lat, lng: nightA.lng }, [nightC, nightB, nightA])
    assert.equal(nearby[0]?.id, nightA.id)
  })
})
