import assert from 'node:assert/strict'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { describe, it } from 'node:test'
import { openDatabase } from '../../core/db.ts'
import { createPinsRepository } from './repository.ts'

function createTestRepository() {
  const directory = mkdtempSync(path.join(tmpdir(), 'tekateka-pins-'))
  const database = openDatabase(path.join(directory, 'pins.db'))
  return createPinsRepository(database)
}

describe('pins repository', () => {
  it('stores a pin and returns it by id', () => {
    const repository = createTestRepository()
    const created = repository.insert({
      title: 'Public market',
      details: 'Open until evening.',
      lat: 16.0656,
      lng: 120.3522,
    })

    assert.equal(created.title, 'Public market')
    assert.deepEqual(repository.getById(created.id), created)
  })

  it('returns only pins inside the current area', () => {
    const repository = createTestRepository()
    const nearby = repository.insert({
      title: 'Area plaza',
      details: 'Inside the current area.',
      lat: 16.0656,
      lng: 120.3522,
    })
    repository.insert({
      title: 'Far note',
      details: 'Outside the current area.',
      lat: 14.5995,
      lng: 120.9842,
    })

    const pins = repository.listInArea({
      lat: 16.0656,
      lng: 120.3522,
      radiusKm: 20,
    })

    assert.deepEqual(
      pins.map((pin) => pin.id),
      [nearby.id],
    )
  })

  it('attaches an image name to an existing pin', () => {
    const repository = createTestRepository()
    const created = repository.insert({
      title: 'Public market',
      details: 'Open until evening.',
      lat: 16.0656,
      lng: 120.3522,
    })

    const updated = repository.setImageName(created.id, `${created.id}.png`)
    assert.equal(updated?.imageUrl, `/api/pin-images/${created.id}.png`)
  })
})
