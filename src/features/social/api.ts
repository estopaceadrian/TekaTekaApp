import { apiFetch, newRequestKey } from '../../lib/http'
import type {
  CommentView,
  PinConfirmStats,
  PinVoteResult,
  PinVoteStats,
  ReactionCount,
  ReactionEmoji,
} from './types'

const API_BASE = import.meta.env.VITE_API_BASE ?? ''

async function send(path: string, init?: Parameters<typeof apiFetch>[1]): Promise<Response> {
  return apiFetch(path, init)
}

async function readError(response: Response, fallback: string): Promise<string> {
  try {
    const body = (await response.json()) as { error?: string }
    return body.error ?? fallback
  } catch {
    return fallback
  }
}

function writeInit(body?: BodyInit, contentType?: string): Parameters<typeof apiFetch>[1] {
  return {
    method: 'POST',
    idempotencyKey: newRequestKey(),
    headers: contentType ? { 'Content-Type': contentType } : undefined,
    body,
  }
}

export async function fetchPinConfirmations(pinId: string): Promise<PinConfirmStats> {
  const response = await send(`/api/pins/${pinId}/confirmations`)
  if (!response.ok) throw new Error('Could not load confirmations.')
  return (await response.json()) as PinConfirmStats
}

export async function confirmPin(
  pinId: string,
  coords: { lat: number; lng: number },
): Promise<PinConfirmStats & { pointsEarned: number; points: number }> {
  const response = await send(
    `/api/pins/${pinId}/confirmations`,
    writeInit(JSON.stringify({ lat: coords.lat, lng: coords.lng }), 'application/json'),
  )
  if (!response.ok) throw new Error(await readError(response, 'Could not confirm.'))
  return (await response.json()) as PinConfirmStats & { pointsEarned: number; points: number }
}

export async function fetchPinVotes(pinId: string): Promise<PinVoteStats> {
  const response = await send(`/api/pins/${pinId}/votes`)
  if (!response.ok) throw new Error('Could not load votes.')
  return (await response.json()) as PinVoteStats
}

export async function votePin(pinId: string, value: 1 | -1): Promise<PinVoteResult> {
  const response = await send(
    `/api/pins/${pinId}/votes`,
    writeInit(JSON.stringify({ value }), 'application/json'),
  )
  if (!response.ok) throw new Error(await readError(response, 'Could not save the vote.'))
  return (await response.json()) as PinVoteResult
}

export async function fetchPinReactions(pinId: string): Promise<ReactionCount[]> {
  const response = await send(`/api/pins/${pinId}/reactions`)
  if (!response.ok) throw new Error('Could not load reactions.')
  return (await response.json()) as ReactionCount[]
}

export async function fetchCommentReactions(commentId: string): Promise<ReactionCount[]> {
  const response = await send(`/api/comments/${commentId}/reactions`)
  if (!response.ok) throw new Error('Could not load reactions.')
  return (await response.json()) as ReactionCount[]
}

function withCommentImages(comment: CommentView): CommentView {
  return {
    ...comment,
    imageUrl:
      comment.imageUrl && !comment.imageUrl.startsWith('http')
        ? `${API_BASE}${comment.imageUrl}`
        : comment.imageUrl,
    replies: comment.replies.map(withCommentImages),
  }
}

export async function fetchComments(
  pinId: string,
  offset = 0,
): Promise<{ items: CommentView[]; hasMore: boolean; nextOffset: number | null }> {
  const params = new URLSearchParams({ offset: String(offset) })
  const response = await send(`/api/pins/${pinId}/comments?${params}`)
  if (!response.ok) throw new Error('Could not load comments.')
  const page = (await response.json()) as {
    items: CommentView[]
    hasMore: boolean
    nextOffset: number | null
  }
  return { ...page, items: page.items.map(withCommentImages) }
}

export async function postComment(
  pinId: string,
  body: string,
  parentId: string | null,
): Promise<string> {
  const response = await send(
    `/api/pins/${pinId}/comments`,
    writeInit(JSON.stringify({ body, parentId }), 'application/json'),
  )
  if (!response.ok) throw new Error(await readError(response, 'Could not save the comment.'))
  const created = (await response.json()) as { id: string }
  return created.id
}

export async function uploadCommentImage(commentId: string, image: File): Promise<void> {
  const response = await send(
    `/api/comments/${commentId}/image`,
    writeInit(image, image.type || 'application/octet-stream'),
  )
  if (!response.ok) throw new Error(await readError(response, 'Could not save the comment image.'))
}

export async function togglePinReaction(pinId: string, emoji: ReactionEmoji): Promise<void> {
  const response = await send(
    `/api/pins/${pinId}/reactions`,
    writeInit(JSON.stringify({ emoji }), 'application/json'),
  )
  if (!response.ok) throw new Error(await readError(response, 'Could not react.'))
}

export async function toggleCommentReaction(
  commentId: string,
  emoji: ReactionEmoji,
): Promise<void> {
  const response = await send(
    `/api/comments/${commentId}/reactions`,
    writeInit(JSON.stringify({ emoji }), 'application/json'),
  )
  if (!response.ok) throw new Error(await readError(response, 'Could not react.'))
}

export async function reportPin(pinId: string, reason: string): Promise<void> {
  const response = await send(
    `/api/pins/${pinId}/report`,
    writeInit(JSON.stringify({ reason }), 'application/json'),
  )
  if (!response.ok) throw new Error(await readError(response, 'Could not report the pin.'))
}

export async function reportComment(commentId: string, reason: string): Promise<void> {
  const response = await send(
    `/api/comments/${commentId}/report`,
    writeInit(JSON.stringify({ reason }), 'application/json'),
  )
  if (!response.ok) throw new Error(await readError(response, 'Could not report the comment.'))
}
