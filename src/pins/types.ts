export type SharedPin = {
  id: string
  title: string
  details: string
  lat: number
  lng: number
  createdAt: string
  imageUrl: string | null
}

export type NewPin = {
  title: string
  details: string
  lat: number
  lng: number
}
