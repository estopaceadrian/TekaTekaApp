import type { PinCategory } from '../../../shared/pins/categories.ts'

export type SharedPin = {
  id: string
  category: PinCategory
  title: string
  details: string
  lat: number
  lng: number
  createdAt: string
  imageUrl: string | null
  authorUsername: string | null
  authorId: string | null
  commentsClosed: boolean
}

export type CreatedPin = SharedPin & {
  uploadToken: string
  pointsEarned?: number
  points?: number
}

export type NewPin = {
  category: PinCategory
  title: string
  details: string
  lat: number
  lng: number
}

export type ReviewPin = {
  id: string
  title: string
  details: string
  createdAt: string
  commentsClosed: boolean
}