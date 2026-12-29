import assert from 'node:assert/strict'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { describe, it } from 'node:test'
import { openDatabase } from '../../core/db.ts'
import { createPinsRepository } from './repository.ts'
import { createPinsService } from './service.ts'

describe('pin details update', () => {
  it('updates details and writes a changelog entry', () => {
    const directory = mkdtempSync(path.join(tmpdir(), 'tekateka-update-'))
    const database = openDatabase(path.join(directory, 'pins.db'))
    const repository = createPinsRepository(database)
    const service = createPinsService(repository)
    const created = repository.insert(
      {
        category: 'market',
        title: 'Public market',
        details: 'Open until evening.',
        lat: 16.0656,
        lng: 120.3522,
      },
      'author-1',
    )

    const here = { lat: 16.0656, lng: 120.3522 }
    const updated = service.updateDetails(created.id, 'Closes at 6.', here)
    assert.equal(updated?.details, 'Closes at 6.')
    assert.throws(
      () => service.updateDetails(created.id, 'Far edit.', { lat: 14.5995, lng: 120.9842 }),
      /AREA/,
    )
    const unchanged = service.updateDetails(created.id, 'Closes at 6.', here)
    assert.equal(unchanged?.details, 'Closes at 6.')
    assert.equal(
      repository.listChangelog({ lat: 16.0656, lng: 120.3522, radiusKm: 20 }).length,
      1,
    )
    const changelog = repository.listChangelog({
      lat: 16.0656,
      lng: 120.3522,
      radiusKm: 20,
    })
    assert.equal(changelog[0]?.reason, 'updated')
    assert.equal(changelog[0]?.title, 'Public market')
  })
})
