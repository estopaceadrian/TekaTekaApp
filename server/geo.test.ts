import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { areaBox, distanceKm, parseAreaQuery } from './geo.ts'

describe('parseAreaQuery', () => {
  it('requires an area filter', () => {
    assert.equal(parseAreaQuery('/api/pins'), 'Area filter needs lat, lng, and radiusKm.')
  })

  it('accepts a Philippines area', () => {
    assert.deepEqual(
      parseAreaQuery('/api/pins?lat=16.0656&lng=120.3522&radiusKm=20'),
      { lat: 16.0656, lng: 120.3522, radiusKm: 20 },
    )
  })

  it('rejects a point outside the Philippines map', () => {
    assert.equal(
      parseAreaQuery('/api/pins?lat=40&lng=120&radiusKm=20'),
      'Area filter must stay inside the Philippines map.',
    )
  })
})

describe('areaBox', () => {
  it('keeps a nearby Dagupan pin and drops a Manila pin', () => {
    const area = { lat: 16.0656, lng: 120.3522, radiusKm: 20 }
    const box = areaBox(area)
    const nearby = { lat: 16.075, lng: 120.343 }
    const manila = { lat: 14.5995, lng: 120.9842 }

    assert.equal(nearby.lat >= box.minLat && nearby.lat <= box.maxLat, true)
    assert.equal(distanceKm(area, nearby) <= area.radiusKm, true)
    assert.equal(distanceKm(area, manila) <= area.radiusKm, false)
  })
})
