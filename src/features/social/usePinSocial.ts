import { useCallback, useEffect, useState } from 'react'
import {
  confirmPin,
  fetchCommentReactions,
  fetchComments,
  fetchPinConfirmations,
  fetchPinReactions,
  fetchPinVotes,
  postComment,
  uploadCommentImage,
  reportComment,
  reportPin,
  toggleCommentReaction,
  togglePinReaction,
  votePin,
} from './api'
import type {
  CommentView,
  PinConfirmStats,
  PinVoteResult,
  PinVoteStats,
  ReactionCount,
  ReactionEmoji,
} from './types'

async function loadCommentReactions(comments: CommentView[]) {
  const ids = comments.flatMap((comment) => [
    comment.id,
    ...comment.replies.map((reply) => reply.id),
  ])
  const pairs = await Promise.all(
    ids.map(async (id) => [id, await fetchCommentReactions(id)] as const),
  )
  return Object.fromEntries(pairs) as Record<string, ReactionCount[]>
}

export function usePinSocial(
  pinId: string | null,
  socialEnabled: boolean,
  origin: { lat: number; lng: number } | null,
) {
  const [comments, setComments] = useState<CommentView[]>([])
  const [reactions, setReactions] = useState<ReactionCount[]>([])
  const [commentReactions, setCommentReactions] = useState<Record<string, ReactionCount[]>>({})
  const [confirmations, setConfirmations] = useState<PinConfirmStats | null>(null)
  const [confirmBusy, setConfirmBusy] = useState(false)
  const [confirmToast, setConfirmToast] = useState<string | null>(null)
  const [votes, setVotes] = useState<PinVoteStats | null>(null)
  const [voteBusy, setVoteBusy] = useState(false)
  const [voteError, setVoteError] = useState<string | null>(null)
  const [nextOffset, setNextOffset] = useState<number | null>(0)
  const [error, setError] = useState<string | null>(null)

  const reloadConfirmations = useCallback(async () => {
    if (!pinId) return
    try {
      setConfirmations(await fetchPinConfirmations(pinId))
    } catch {
      setConfirmations(null)
    }
  }, [pinId])

  const reloadVotes = useCallback(async () => {
    if (!pinId) return
    try {
      setVotes(await fetchPinVotes(pinId))
      setVoteError(null)
    } catch {
      setVotes(null)
    }
  }, [pinId])

  const reload = useCallback(async () => {
    if (!pinId) return
    void reloadConfirmations()
    void reloadVotes()
    if (!socialEnabled) {
      setComments([])
      setReactions([])
      setCommentReactions({})
      setNextOffset(null)
      setError(null)
      return
    }
    try {
      const [commentPage, reactionCounts] = await Promise.all([
        fetchComments(pinId, 0),
        fetchPinReactions(pinId),
      ])
      setComments(commentPage.items)
      setNextOffset(commentPage.nextOffset)
      setReactions(reactionCounts)
      setCommentReactions(await loadCommentReactions(commentPage.items))
      setError(null)
    } catch {
      setError('Could not load comments.')
    }
  }, [pinId, reloadConfirmations, reloadVotes, socialEnabled])

  useEffect(() => {
    // Load after the effect returns, so the state updates inside reload()
    // do not run synchronously in the effect body.
    let active = true
    queueMicrotask(() => {
      if (active) void reload()
    })
    return () => {
      active = false
    }
  }, [reload])

  useEffect(() => {
    if (!confirmToast) return
    const timer = window.setTimeout(() => setConfirmToast(null), 3500)
    return () => window.clearTimeout(timer)
  }, [confirmToast])

  const loadMore = useCallback(async () => {
    if (!pinId || nextOffset == null) return
    const page = await fetchComments(pinId, nextOffset)
    setComments((current) => {
      const merged = [...current, ...page.items]
      void loadCommentReactions(page.items).then((next) => {
        setCommentReactions((existing) => ({ ...existing, ...next }))
      })
      return merged
    })
    setNextOffset(page.nextOffset)
  }, [nextOffset, pinId])

  const addComment = useCallback(
    async (body: string, parentId: string | null, image: File | null = null) => {
      if (!pinId) return
      const id = await postComment(pinId, body, parentId)
      if (image) await uploadCommentImage(id, image)
      await reload()
    },
    [pinId, reload],
  )

  const reactToPin = useCallback(
    async (emoji: ReactionEmoji) => {
      if (!pinId) return
      await togglePinReaction(pinId, emoji)
      setReactions(await fetchPinReactions(pinId))
    },
    [pinId],
  )

  const reactToComment = useCallback(async (commentId: string, emoji: ReactionEmoji) => {
    await toggleCommentReaction(commentId, emoji)
    await reload()
  }, [reload])

  const reportThisPin = useCallback(
    async (reason: string) => {
      if (!pinId) return
      await reportPin(pinId, reason)
    },
    [pinId],
  )

  const reportThisComment = useCallback(async (commentId: string, reason: string) => {
    await reportComment(commentId, reason)
  }, [])

  const voteThisPin = useCallback(
    async (value: 1 | -1): Promise<PinVoteResult | null> => {
      if (!pinId) return null
      setVoteBusy(true)
      setVoteError(null)
      try {
        const result = await votePin(pinId, value)
        setVotes({
          score: result.score,
          up: result.up,
          down: result.down,
          mine: result.mine,
        })
        return result
      } catch (error) {
        setVoteError(error instanceof Error ? error.message : 'Could not save the vote.')
        return null
      } finally {
        setVoteBusy(false)
      }
    },
    [pinId],
  )

  const confirmThisPin = useCallback(async () => {
    if (!pinId) return null
    if (!origin) {
      setConfirmToast('Share your location to confirm.')
      return null
    }
    setConfirmBusy(true)
    try {
      const result = await confirmPin(pinId, origin)
      setConfirmations({
        count: result.count,
        lastAt: result.lastAt,
        mine: result.mine,
      })
      const impact =
        result.count === 1
          ? '1 person confirmed this week'
          : `${result.count} people confirmed this week`
      setConfirmToast(`${impact} · +${result.pointsEarned} EXP`)
      return result
    } catch (error) {
      setConfirmToast(error instanceof Error ? error.message : 'Could not confirm.')
      return null
    } finally {
      setConfirmBusy(false)
    }
  }, [origin, pinId])

  return {
    comments,
    reactions,
    commentReactions,
    confirmations,
    confirmBusy,
    confirmToast,
    votes,
    voteBusy,
    voteError,
    nextOffset,
    error,
    reload,
    loadMore,
    addComment,
    reactToPin,
    reactToComment,
    confirmThisPin,
    voteThisPin,
    reportThisPin,
    reportThisComment,
  }
}