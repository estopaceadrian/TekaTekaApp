import type { DatabaseSync } from 'node:sqlite'

export function createSocialRepository(database: DatabaseSync) {
  const pinMeta = database.prepare(`
    SELECT comments_closed AS commentsClosed, author_id AS authorId, lat, lng
    FROM pins
    WHERE id = ? AND hidden = 0
  `)
  const insertComment = database.prepare(`
    INSERT INTO comments (id, pin_id, parent_id, author_id, body, created_at, hidden)
    VALUES (?, ?, ?, ?, ?, ?, 0)
  `)
  const commentById = database.prepare(`
    SELECT id, pin_id AS pinId, parent_id AS parentId, author_id AS authorId, hidden, image_name AS imageName
    FROM comments
    WHERE id = ?
  `)
  const listComments = database.prepare(`
    SELECT c.id, c.parent_id AS parentId, u.username AS authorUsername, c.body, c.created_at AS createdAt, c.image_name AS imageName
    FROM comments c
    JOIN users u ON u.id = c.author_id
    WHERE c.pin_id = ? AND c.hidden = 0
    ORDER BY c.created_at ASC, c.id ASC
    LIMIT ? OFFSET ?
  `)
  const setCommentImage = database.prepare(`
    UPDATE comments
    SET image_name = ?
    WHERE id = ? AND image_name IS NULL AND hidden = 0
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
  const voteFor = database.prepare(`
    SELECT value FROM pin_votes WHERE pin_id = ? AND user_id = ?
  `)
  const setVote = database.prepare(`
    INSERT INTO pin_votes (pin_id, user_id, value, created_at)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(pin_id, user_id) DO UPDATE SET value = excluded.value, created_at = excluded.created_at
  `)
  const clearVote = database.prepare(`
    DELETE FROM pin_votes WHERE pin_id = ? AND user_id = ?
  `)
  const voteStats = database.prepare(`
    SELECT
      COALESCE(SUM(CASE WHEN value = 1 THEN 1 ELSE 0 END), 0) AS up,
      COALESCE(SUM(CASE WHEN value = -1 THEN 1 ELSE 0 END), 0) AS down
    FROM pin_votes
    WHERE pin_id = ?
  `)

  return {
    pinOpen(pinId: string): boolean {
      const row = pinMeta.get(pinId) as { commentsClosed: number } | undefined
      return row != null && row.commentsClosed === 0
    },

    pinForConfirm(pinId: string) {
      return pinMeta.get(pinId) as
        | { commentsClosed: number; authorId: string | null; lat: number; lng: number }
        | undefined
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
        | {
            id: string
            pinId: string
            parentId: string | null
            authorId: string
            hidden: number
            imageName: string | null
          }
        | undefined
    },

    listComments(pinId: string, limit: number, offset: number) {
      return listComments.all(pinId, limit, offset) as Array<{
        id: string
        parentId: string | null
        authorUsername: string
        body: string
        createdAt: string
        imageName: string | null
      }>
    },

    attachCommentImage(id: string, imageName: string) {
      return setCommentImage.run(imageName, id).changes > 0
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

    voteFor(pinId: string, userId: string) {
      const row = voteFor.get(pinId, userId) as { value: number } | undefined
      return row?.value ?? null
    },

    setVote(pinId: string, userId: string, value: number, createdAt: string) {
      setVote.run(pinId, userId, value, createdAt)
    },

    clearVote(pinId: string, userId: string) {
      clearVote.run(pinId, userId)
    },

    voteStats(pinId: string, userId: string | null) {
      const row = voteStats.get(pinId) as { up: number; down: number }
      return {
        up: Number(row.up),
        down: Number(row.down),
        mine: userId
          ? ((voteFor.get(pinId, userId) as { value: number } | undefined)?.value ?? 0)
          : 0,
      }
    },
  }
}

export type SocialRepository = ReturnType<typeof createSocialRepository>