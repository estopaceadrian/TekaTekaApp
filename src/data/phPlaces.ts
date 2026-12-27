import places from './phPlaces.json'

export type PhPlace = {
  id: string
  name: string
  province: string
  lat: number
  lng: number
}

export const PH_PLACES = places as PhPlace[]
