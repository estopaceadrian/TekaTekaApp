import { useState } from 'react'
import type { PublicUser } from '../auth'
import type { CommentView, ReactionCount, ReactionEmoji } from '../social'
import { CommentInput } from './CommentInput'
import { PinPhoto } from './PinPhoto'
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
  onAddComment: (body: string, parentId: string | null, image: File | null) => Promise<void>
  onReactComment: (commentId: string, emoji: ReactionEmoji) => Promise<void>
  onReportComment: (commentId: string, reason: string) => Promise<void>
  onLogin: () => void
}

function CommentItem({
  comment,
  user,
  commentsClosed,
  reactions,
  onAddComment,
  onReact,
  onReport,
  onLogin,
  commentReactions,
  depth,
}: {
  comment: CommentView
  user: PublicUser | null
  commentsClosed: boolean
  reactions: ReactionCount[]
  onAddComment: (body: string, parentId: string | null, image: File | null) => Promise<void>
  onReact: (commentId: string, emoji: ReactionEmoji) => Promise<void>
  onReport: (commentId: string, reason: string) => Promise<void>
  onLogin: () => void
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
      {comment.body ? <p>{comment.body}</p> : null}
      {comment.imageUrl ? (
        <PinPhoto
          className="comment-image"
          src={comment.imageUrl}
          alt={`Photo from ${comment.authorUsername}`}
        />
      ) : null}
      <ReactionBar
        reactions={reactions}
        disabled={commentsClosed}
        needsLogin={!user}
        onNeedLogin={onLogin}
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
          onSubmit={async (body, image) => {
            await onAddComment(body, comment.id, image)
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
              onLogin={onLogin}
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
  onLogin,
}: CommentThreadProps) {
  return (
    <section className="comment-thread" aria-label="Comments">
      <h3 className="section-title">Comments</h3>
      {!commentsClosed && user ? (
        <CommentInput
          label="Add a comment"
          onSubmit={(body, image) => onAddComment(body, null, image)}
        />
      ) : !commentsClosed ? (
        <button type="button" className="text-button" onClick={onLogin}>
          Log in to comment
        </button>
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
            onLogin={onLogin}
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