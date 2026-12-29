import type {
  CommentView,
  PinConfirmStats,
  PinVoteResult,
  PinVoteStats,
  ReactionCount,
  ReactionEmoji,
} from './types'

const API_BASE = import.meta.env.VITE_API_BASE ?? ''

async function send(path: string, init?: RequestInit): Promise<Response> {
  return fetch(`${API_BASE}${path}`, { credentials: 'include', ...init })
}

async function readError(response: Response, fallback: string): Promise<string> {
  try {
    const body = (await response.json()) as { error?: string }
    return body.error ?? fallback
  } catch {
    return fallback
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
  const response = await send(`/api/pins/${pinId}/confirmations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lat: coords.lat, lng: coords.lng }),
  })
  if (!response.ok) throw new Error(await readError(response, 'Could not confirm.'))
  return (await response.json()) as PinConfirmStats & { pointsEarned: number; points: number }
}

export async function fetchPinVotes(pinId: string): Promise<PinVoteStats> {
  const response = await send(`/api/pins/${pinId}/votes`)
  if (!response.ok) throw new Error('Could not load votes.')
  return (await response.json()) as PinVoteStats
}

export async function votePin(pinId: string, value: 1 | -1): Promise<PinVoteResult> {
  const response = await send(`/api/pins/${pinId}/votes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ value }),
  })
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

export async function fetchComments(
  pinId: string,
  offset = 0,
): Promise<{ items: CommentView[]; hasMore: boolean; nextOffset: number | null }> {
  const params = new URLSearchParams({ offset: String(offset) })
  const response = await send(`/api/pins/${pinId}/comments?${params}`)
  if (!response.ok) throw new Error('Could not load comments.')
  return (await response.json()) as {
    items: CommentView[]
    hasMore: boolean
    nextOffset: number | null
  }
}

export async function postComment(
  pinId: string,
  body: string,
  parentId: string | null,
): Promise<void> {
  const response = await send(`/api/pins/${pinId}/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ body, parentId }),
  })
  if (!response.ok) throw new Error(await readError(response, 'Could not save the comment.'))
}

export async function togglePinReaction(pinId: string, emoji: ReactionEmoji): Promise<void> {
  const response = await send(`/api/pins/${pinId}/reactions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ emoji }),
  })
  if (!response.ok) throw new Error(await readError(response, 'Could not react.'))
}

export async function toggleCommentReaction(
  commentId: string,
  emoji: ReactionEmoji,
): Promise<void> {
  const response = await send(`/api/comments/${commentId}/reactions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ emoji }),
  })
  if (!response.ok) throw new Error(await readError(response, 'Could not react.'))
}

export async function reportPin(pinId: string, reason: string): Promise<void> {
  const response = await send(`/api/pins/${pinId}/report`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reason }),
  })
  if (!response.ok) throw new Error(await readError(response, 'Could not report the pin.'))
}

export async function reportComment(commentId: string, reason: string): Promise<void> {
  const response = await send(`/api/comments/${commentId}/report`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reason }),
  })
  if (!response.ok) throw new Error(await readError(response, 'Could not report the comment.'))
}