import type { AreaQuery } from '../../core/geo.ts'
import { collapsePins, DUPLICATE_RADIUS_KM, findDuplicatePin } from './duplicates.ts'
import { createPinsRepository, type PinsRepository } from './repository.ts'
import type { CreatedPin, NewPin, ReviewPin, SharedPin } from './types.ts'
import { uploadTokenMatches } from './uploadToken.ts'

export function createPinsService(repository: PinsRepository = createPinsRepository()) {
  return {
    list(area: AreaQuery): SharedPin[] {
      return collapsePins(repository.listInArea(area))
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
  }
}

export type PinsService = ReturnType<typeof createPinsService>

export const pinsService = createPinsService()