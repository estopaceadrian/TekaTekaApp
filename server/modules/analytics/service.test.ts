import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { describe, it } from 'node:test'
import { migrate } from '../../core/db.ts'
import { AnalyticsError, createAnalyticsService } from './service.ts'

function setup() {
  const database = new DatabaseSync(':memory:')
  migrate(database)
  return createAnalyticsService(database)
}

describe('analytics service', () => {
  it('stores a typed event and counts the funnel', () => {
    const analytics = setup()
    analytics.capture({
      name: 'map_opened',
      visitorId: 'visitor_1',
      environment: 'dev',
      simulated: false,
    })
    analytics.capture({
      name: 'map_opened',
      visitorId: 'visitor_1',
      environment: 'dev',
      simulated: false,
    })
    const steps = analytics.funnel()
    assert.equal(steps.find((step) => step.name === 'map_opened')?.visitors, 1)
  })

  it('drops coordinate properties and rejects unknown events', () => {
    const analytics = setup()
    analytics.capture({
      name: 'pin_opened',
      visitorId: 'visitor_2',
      properties: { own_pin: false, lat: 16.04, lng: 120.33 },
    })
    assert.throws(
      () =>
        analytics.capture({
          name: 'made_up',
          visitorId: 'visitor_2',
        }),
      (error: AnalyticsError) => {
        assert.equal(error.status, 400)
        return true
      },
    )
  })

  it('lists recent client and server errors', () => {
    const analytics = setup()
    analytics.capture({
      name: 'client_error',
      visitorId: 'visitor_err',
      properties: { message: 'Map failed', route: '/' },
    })
    analytics.capture({
      name: 'server_error',
      visitorId: 'server_api',
      properties: { message: 'Could not load pins.', route: '/api/pins', status: 500 },
    })
    const errors = analytics.recentErrors()
    assert.equal(errors.length, 2)
    assert.equal(errors[0]?.name, 'server_error')
    assert.equal(errors[0]?.route, '/api/pins')
    assert.equal(errors[1]?.message, 'Map failed')
  })

  it('keeps simulated visitors out of the default funnel', () => {
    const analytics = setup()
    analytics.capture({
      name: 'pin_confirmed',
      visitorId: 'sim_user_1',
      simulated: true,
    })
    assert.equal(analytics.funnel().find((step) => step.name === 'pin_confirmed')?.visitors, 0)
    assert.equal(
      analytics.funnel(true).find((step) => step.name === 'pin_confirmed')?.visitors,
      1,
    )
  })
})
