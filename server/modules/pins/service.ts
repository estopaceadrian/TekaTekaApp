import type { AreaQuery } from '../../core/geo.ts'
import { collapsePins, DUPLICATE_RADIUS_KM, findDuplicatePin } from './duplicates.ts'
import { createPinsRepository, type PinsRepository } from './repository.ts'
import type { NewPin, SharedPin } from './types.ts'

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

    create(input: NewPin): SharedPin {
      return repository.insert(input)
    },

    attachImage(id: string, imageName: string): SharedPin | null {
      return repository.setImageName(id, imageName)
    },
  }
}

export type PinsService = ReturnType<typeof createPinsService>

export const pinsService = createPinsService()
