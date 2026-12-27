import { useCallback, useEffect, useState } from 'react'
import {
  confirmPin,
  fetchCommentReactions,
  fetchComments,
  fetchPinConfirmations,
  fetchPinReactions,
  postComment,
  reportComment,
  reportPin,
  toggleCommentReaction,
  togglePinReaction,
} from './api'
import type { CommentView, PinConfirmStats, ReactionCount, ReactionEmoji } from './types'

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

export function usePinSocial(pinId: string | null, socialEnabled: boolean) {
  const [comments, setComments] = useState<CommentView[]>([])
  const [reactions, setReactions] = useState<ReactionCount[]>([])
  const [commentReactions, setCommentReactions] = useState<Record<string, ReactionCount[]>>({})
  const [confirmations, setConfirmations] = useState<PinConfirmStats | null>(null)
  const [confirmBusy, setConfirmBusy] = useState(false)
  const [confirmToast, setConfirmToast] = useState<string | null>(null)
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

  const reload = useCallback(async () => {
    if (!pinId) return
    void reloadConfirmations()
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
  }, [pinId, reloadConfirmations, socialEnabled])

  useEffect(() => {
    void reload()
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
      void loadCommentReactions(merged).then(setCommentReactions)
      return merged
    })
    setNextOffset(page.nextOffset)
  }, [nextOffset, pinId])

  const addComment = useCallback(
    async (body: string, parentId: string | null) => {
      if (!pinId) return
      await postComment(pinId, body, parentId)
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

  const confirmThisPin = useCallback(async () => {
    if (!pinId) return null
    setConfirmBusy(true)
    try {
      const result = await confirmPin(pinId)
      setConfirmations({
        count: result.count,
        lastAt: result.lastAt,
        mine: result.mine,
      })
      setConfirmToast(`Thanks! +${result.pointsEarned} pts`)
      return result
    } catch (error) {
      setConfirmToast(error instanceof Error ? error.message : 'Could not confirm.')
      return null
    } finally {
      setConfirmBusy(false)
    }
  }, [pinId])

  return {
    comments,
    reactions,
    commentReactions,
    confirmations,
    confirmBusy,
    confirmToast,
    nextOffset,
    error,
    reload,
    loadMore,
    addComment,
    reactToPin,
    reactToComment,
    confirmThisPin,
    reportThisPin,
    reportThisComment,
  }
}