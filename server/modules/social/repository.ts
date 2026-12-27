import type { DatabaseSync } from 'node:sqlite'

export function createSocialRepository(database: DatabaseSync) {
  const pinMeta = database.prepare(`
    SELECT comments_closed AS commentsClosed, author_id AS authorId
    FROM pins
    WHERE id = ? AND hidden = 0
  `)
  const insertComment = database.prepare(`
    INSERT INTO comments (id, pin_id, parent_id, author_id, body, created_at, hidden)
    VALUES (?, ?, ?, ?, ?, ?, 0)
  `)
  const commentById = database.prepare(`
    SELECT id, pin_id AS pinId, parent_id AS parentId, hidden
    FROM comments
    WHERE id = ?
  `)
  const listComments = database.prepare(`
    SELECT c.id, c.parent_id AS parentId, u.username AS authorUsername, c.body, c.created_at AS createdAt
    FROM comments c
    JOIN users u ON u.id = c.author_id
    WHERE c.pin_id = ? AND c.hidden = 0
    ORDER BY c.created_at ASC, c.id ASC
    LIMIT ? OFFSET ?
  `)
  const toggleReaction = database.prepare(`
    DELETE FROM reactions
    WHERE user_id = ? AND target_type = ? AND target_id = ? AND emoji = ?
  `)
  const insertReaction = database.prepare(`
    INSERT INTO reactions (user_id, target_type, target_id, emoji)
    VALUES (?, ?, ?, ?)
  `)
  const reactionCounts = database.prepare(`
    SELECT emoji, COUNT(*) AS count
    FROM reactions
    WHERE target_type = ? AND target_id = ?
    GROUP BY emoji
  `)
  const myReactions = database.prepare(`
    SELECT emoji
    FROM reactions
    WHERE user_id = ? AND target_type = ? AND target_id = ?
  `)
  const insertReport = database.prepare(`
    INSERT INTO reports (id, reporter_id, pin_id, comment_id, reason, created_at, status)
    VALUES (?, ?, ?, ?, ?, ?, 'open')
  `)
  const hideComment = database.prepare(`UPDATE comments SET hidden = 1 WHERE id = ?`)

  return {
    pinOpen(pinId: string): boolean {
      const row = pinMeta.get(pinId) as { commentsClosed: number } | undefined
      return row != null && row.commentsClosed === 0
    },

    pinForConfirm(pinId: string) {
      return pinMeta.get(pinId) as { commentsClosed: number; authorId: string | null } | undefined
    },

    addComment(
      id: string,
      pinId: string,
      parentId: string | null,
      authorId: string,
      body: string,
      createdAt: string,
    ) {
      insertComment.run(id, pinId, parentId, authorId, body, createdAt)
    },

    comment(id: string) {
      return commentById.get(id) as
        | { id: string; pinId: string; parentId: string | null; hidden: number }
        | undefined
    },

    listComments(pinId: string, limit: number, offset: number) {
      return listComments.all(pinId, limit, offset) as Array<{
        id: string
        parentId: string | null
        authorUsername: string
        body: string
        createdAt: string
      }>
    },

    toggleReaction(userId: string, targetType: string, targetId: string, emoji: string) {
      const removed = toggleReaction.run(userId, targetType, targetId, emoji).changes
      if (!removed) insertReaction.run(userId, targetType, targetId, emoji)
      return !removed
    },

    reactionCounts(targetType: string, targetId: string, userId: string | null) {
      const counts = reactionCounts.all(targetType, targetId) as Array<{
        emoji: string
        count: number
      }>
      const mine = new Set(
        userId
          ? (myReactions.all(userId, targetType, targetId) as Array<{ emoji: string }>).map(
              (row) => row.emoji,
            )
          : [],
      )
      return counts.map((row) => ({ ...row, mine: mine.has(row.emoji) }))
    },

    addReport(
      id: string,
      reporterId: string,
      pinId: string | null,
      commentId: string | null,
      reason: string,
      createdAt: string,
    ) {
      insertReport.run(id, reporterId, pinId, commentId, reason, createdAt)
    },

    hideComment(id: string) {
      hideComment.run(id)
    },
  }
}

export type SocialRepository = ReturnType<typeof createSocialRepository>