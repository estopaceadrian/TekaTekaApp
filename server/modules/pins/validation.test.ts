import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { parseNewPin } from './validation.ts'

describe('parseNewPin', () => {
  it('accepts a Philippines place pin', () => {
    assert.deepEqual(
      parseNewPin(
        JSON.stringify({
          category: 'market',
          title: '  Public market  ',
          details: '  Open until evening.  ',
          lat: 16.0656,
          lng: 120.3522,
        }),
      ),
      {
        category: 'market',
        title: 'Public market',
        details: 'Open until evening.',
        lat: 16.0656,
        lng: 120.3522,
      },
    )
  })

  it('rejects a pin outside the Philippines map', () => {
    assert.equal(
      parseNewPin(
        JSON.stringify({
          category: 'other',
          title: 'Far note',
          details: 'Outside the map.',
          lat: 40,
          lng: 120,
        }),
      ),
      'Place the pin inside the Philippines map.',
    )
  })

  it('rejects missing details', () => {
    assert.equal(
      parseNewPin(
        JSON.stringify({
          category: 'other',
          title: 'Public market',
          details: '   ',
          lat: 16.0656,
          lng: 120.3522,
        }),
      ),
      'Add details for the pin.',
    )
  })

  it('accepts checkpoint or LTO wording in a pin', () => {
    assert.deepEqual(
      parseNewPin(
        JSON.stringify({
          category: 'other',
          title: 'LTO Checkpoints',
          details: 'Checkpoint for motors.',
          lat: 16.0656,
          lng: 120.3522,
        }),
      ),
      {
        category: 'other',
        title: 'LTO Checkpoints',
        details: 'Checkpoint for motors.',
        lat: 16.0656,
        lng: 120.3522,
      },
    )
  })
})
