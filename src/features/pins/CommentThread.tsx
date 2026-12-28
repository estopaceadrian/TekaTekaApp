import { useState } from 'react'
import type { PublicUser } from '../auth/types'
import type { CommentView, ReactionCount, ReactionEmoji } from '../social/types'
import { CommentInput } from './CommentInput'
import { ReactionBar } from './ReactionBar'
import { ReportForm } from './ReportForm'
import { formatAddedAt } from './format'

type CommentThreadProps = {
  comments: CommentView[]
  user: PublicUser | null
  commentsClosed: boolean
  nextOffset: number | null
  commentReactions: Record<string, ReactionCount[]>
  onLoadMore: () => Promise<void>
  onAddComment: (body: string, parentId: string | null) => Promise<void>
  onReactComment: (commentId: string, emoji: ReactionEmoji) => Promise<void>
  onReportComment: (commentId: string, reason: string) => Promise<void>
}

function CommentItem({
  comment,
  user,
  commentsClosed,
  reactions,
  onAddComment,
  onReact,
  onReport,
  commentReactions,
  depth,
}: {
  comment: CommentView
  user: PublicUser | null
  commentsClosed: boolean
  reactions: ReactionCount[]
  onAddComment: (body: string, parentId: string | null) => Promise<void>
  onReact: (commentId: string, emoji: ReactionEmoji) => Promise<void>
  onReport: (commentId: string, reason: string) => Promise<void>
  commentReactions: Record<string, ReactionCount[]>
  depth: number
}) {
  const [replying, setReplying] = useState(false)
  const [reporting, setReporting] = useState(false)

  return (
    <li className="comment-item">
      <p className="comment-meta">
        <strong>{comment.authorUsername}</strong> · {formatAddedAt(comment.createdAt)}
      </p>
      <p>{comment.body}</p>
      <ReactionBar
        reactions={reactions}
        disabled={!user || commentsClosed}
        onReact={(emoji) => void onReact(comment.id, emoji)}
      />
      {user && !commentsClosed ? (
        <div className="comment-actions">
          {depth === 0 ? (
            <button type="button" className="text-button" onClick={() => setReplying((open) => !open)}>
              Reply
            </button>
          ) : null}
          <button
            type="button"
            className="text-button"
            onClick={() => setReporting((open) => !open)}
          >
            Report
          </button>
        </div>
      ) : null}
      {reporting ? (
        <ReportForm
          label="Why are you reporting this comment?"
          onCancel={() => setReporting(false)}
          onSubmit={async (reason) => {
            await onReport(comment.id, reason)
            setReporting(false)
          }}
        />
      ) : null}
      {replying ? (
        <CommentInput
          label="Reply"
          onSubmit={async (body) => {
            await onAddComment(body, comment.id)
            setReplying(false)
          }}
        />
      ) : null}
      {comment.replies.length > 0 ? (
        <ul className="comment-replies">
          {comment.replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              user={user}
              commentsClosed={commentsClosed}
              reactions={commentReactions[reply.id] ?? []}
              onAddComment={onAddComment}
              onReact={onReact}
              onReport={onReport}
              commentReactions={commentReactions}
              depth={1}
            />
          ))}
        </ul>
      ) : null}
    </li>
  )
}

export function CommentThread({
  comments,
  user,
  commentsClosed,
  nextOffset,
  commentReactions,
  onLoadMore,
  onAddComment,
  onReactComment,
  onReportComment,
}: CommentThreadProps) {
  return (
    <section className="comment-thread" aria-label="Comments">
      <h3 className="section-title">Comments</h3>
      {!commentsClosed && user ? (
        <CommentInput label="Add a comment" onSubmit={(body) => onAddComment(body, null)} />
      ) : !commentsClosed ? (
        <p className="pin-hint">Log in to comment.</p>
      ) : null}
      <ul className="comment-list">
        {comments.map((comment) => (
          <CommentItem
            key={comment.id}
            comment={comment}
            user={user}
            commentsClosed={commentsClosed}
            reactions={commentReactions[comment.id] ?? []}
            onAddComment={onAddComment}
            onReact={onReactComment}
            onReport={onReportComment}
            commentReactions={commentReactions}
            depth={0}
          />
        ))}
      </ul>
      {comments.length === 0 && !commentsClosed ? (
        <p className="pin-hint">No comments yet.</p>
      ) : null}
      {nextOffset != null ? (
        <button type="button" className="text-button" onClick={() => void onLoadMore()}>
          Load more comments
        </button>
      ) : null}
    </section>
  )
}