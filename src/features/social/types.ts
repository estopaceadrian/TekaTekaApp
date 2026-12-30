export const REACTION_EMOJIS = ['❤️', '👍', '😂', '😮'] as const

export type ReactionEmoji = (typeof REACTION_EMOJIS)[number]

export type CommentView = {
  id: string
  parentId: string | null
  authorUsername: string
  body: string
  createdAt: string
  imageUrl: string | null
  replies: CommentView[]
}

export type ReactionCount = {
  emoji: ReactionEmoji
  count: number
  mine: boolean
}

export type PinConfirmStats = {
  count: number
  lastAt: string | null
  mine: boolean
}

export type PinVoteStats = {
  score: number
  up: number
  down: number
  mine: number
}

export type PinVoteResult = PinVoteStats & {
  removed: boolean
}