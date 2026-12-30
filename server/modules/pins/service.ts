import { CURRENT_AREA_RADIUS_KM } from '../../../shared/config.ts'
import { distanceKm, type AreaQuery } from '../../core/geo.ts'
import { manilaWeekBucket } from '../../../shared/gamification/weekBucket.ts'
import { collapsePins, DUPLICATE_RADIUS_KM, findDuplicatePin } from './duplicates.ts'
import { mentionsReviewTerms } from '../../../shared/pins/moderation.ts'
import { createPinsRepository, type PinsRepository } from './repository.ts'
import type { CreatedPin, NewPin, PinChangelogEntry, ReviewPin, SharedPin } from './types.ts'
import { uploadTokenMatches } from './uploadToken.ts'

export function createPinsService(repository: PinsRepository = createPinsRepository()) {
  return {
    list(area: AreaQuery, now = new Date()): SharedPin[] {
      const weekBucket = manilaWeekBucket(now)
      const pins = collapsePins(repository.listInArea(area))
      const counts = repository.confirmCountsThisWeek(
        pins.map((pin) => pin.id),
        weekBucket,
      )
      return pins.map((pin) => ({
        ...pin,
        confirmsThisWeek: counts.get(pin.id) ?? 0,
      }))
    },

    listChangelog(area: AreaQuery): PinChangelogEntry[] {
      return repository.listChangelog(area)
    },

    get(id: string): SharedPin | null {
      return repository.getById(id)
    },

    findDuplicate(input: NewPin) {
      return findDuplicatePin(
        input,
        repository.listInArea({
          lat: input.lat,
          lng: input.lng,
          radiusKm: DUPLICATE_RADIUS_KM,
        }),
      )
    },

    create(input: NewPin, authorId: string): CreatedPin {
      return repository.insert(input, authorId)
    },

    canUploadImage(
      id: string,
      token: string,
      userId: string | null,
    ): 'missing' | 'forbidden' | 'taken' | 'ok' {
      const auth = repository.getUploadAuth(id)
      if (!auth) return 'missing'
      const tokenOk = uploadTokenMatches(token, auth.uploadTokenHash)
      const ownerOk = userId != null && auth.authorId === userId
      if (!tokenOk && !ownerOk) return 'forbidden'
      if (auth.imageName) return 'taken'
      return 'ok'
    },

    attachImage(id: string, imageName: string): SharedPin | null {
      return repository.setImageName(id, imageName)
    },

    listReviewPins(): ReviewPin[] {
      return repository.listReviewPins()
    },

    hide(id: string) {
      repository.hide(id)
    },

    updateDetails(
      id: string,
      details: string,
      visitor: { lat: number; lng: number },
    ): SharedPin | null {
      const pin = repository.getById(id)
      if (!pin) return null
      if (
        !Number.isFinite(visitor.lat) ||
        !Number.isFinite(visitor.lng) ||
        distanceKm(visitor, pin) > CURRENT_AREA_RADIUS_KM
      ) {
        throw new Error('AREA')
      }
      if (pin.details === details) return pin
      const commentsClosed = pin.commentsClosed || mentionsReviewTerms(pin.title, details)
      const updated = repository.updateDetails(id, details, commentsClosed)
      if (!updated) return null
      repository.addChangelog(updated, 'updated', new Date().toISOString())
      return updated
    },
  }
}

export type PinsService = ReturnType<typeof createPinsService>

export const pinsService = createPinsService()