import { distanceKm, formatDistance, type Coordinates } from '../location'
import type { PublicUser } from '../auth/types'
import type { CommentView, PinConfirmStats, ReactionCount, ReactionEmoji } from '../social/types'
import { useState } from 'react'
import { CommentThread } from './CommentThread'
import { PinConfirmBar } from './PinConfirmBar'
import { ReactionBar } from './ReactionBar'
import { ReportForm } from './ReportForm'
import { formatPinCategory } from './categoryLabels'
import { formatPinWhen } from './format'
import { PinPhoto } from './PinPhoto'
import type { SharedPin } from './types'

type PostCardProps = {
  pin: SharedPin
  origin: Coordinates | null
  user: PublicUser | null
  comments: CommentView[]
  reactions: ReactionCount[]
  commentReactions: Record<string, ReactionCount[]>
  commentsError: string | null
  nextOffset: number | null
  onClose: () => void
  onLoadMore: () => Promise<void>
  onAddComment: (body: string, parentId: string | null) => Promise<void>
  onReactPin: (emoji: ReactionEmoji) => Promise<void>
  onReactComment: (commentId: string, emoji: ReactionEmoji) => Promise<void>
  onReportPin: (reason: string) => Promise<void>
  onReportComment: (commentId: string, reason: string) => Promise<void>
  confirmations: PinConfirmStats | null
  confirmBusy: boolean
  confirmToast: string | null
  onConfirmPin: () => Promise<void>
  onLogin: () => void
}

export function PostCard({
  pin,
  origin,
  user,
  comments,
  reactions,
  commentReactions,
  commentsError,
  nextOffset,
  onClose,
  onLoadMore,
  onAddComment,
  onReactPin,
  onReactComment,
  onReportPin,
  onReportComment,
  confirmations,
  confirmBusy,
  confirmToast,
  onConfirmPin,
  onLogin,
}: PostCardProps) {
  const [reporting, setReporting] = useState(false)

  return (
    <article className="map-pin-card post-card" aria-label={pin.title}>
      <p className="sheet-grab" aria-hidden="true" />
      <header className="map-pin-card-head">
        <div className="map-pin-card-titles">
          <span className="category-badge">{formatPinCategory(pin.category)}</span>
          <h2>{pin.title}</h2>
        </div>
        <button type="button" className="icon-button" aria-label="Close pin and return to the list" onClick={onClose}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path
              d="M6.4 5.3 12 10.9l5.6-5.6 1.1 1.1-5.6 5.6 5.6 5.6-1.1 1.1L12 13.1l-5.6 5.6-1.1-1.1 5.6-5.6-5.6-5.6z"
              fill="currentColor"
            />
          </svg>
        </button>
      </header>
      {pin.commentsClosed ? (
        <p className="notice-banner" role="status">
          Comments are closed on this pin while it is reviewed.
        </p>
      ) : null}
      {pin.imageUrl ? (
        <PinPhoto
          className="map-pin-card-image"
          src={pin.imageUrl}
          alt={`Photo of ${pin.title}`}
        />
      ) : null}
      <p className="map-pin-card-details">{pin.details}</p>
      <p className="map-pin-card-meta">
        {pin.authorUsername ? `${pin.authorUsername} · ` : null}
        {origin ? `${formatDistance(distanceKm(origin, pin))} · ` : null}
        {formatPinWhen(pin.createdAt)}
      </p>
      <PinConfirmBar
        authorId={pin.authorId}
        user={user}
        stats={confirmations}
        busy={confirmBusy}
        toast={confirmToast}
        onConfirm={() => void onConfirmPin()}
        onLogin={onLogin}
      />
      <div className="post-card-social">
        <ReactionBar
          reactions={reactions}
          disabled={!user || pin.commentsClosed}
          onReact={(emoji) => void onReactPin(emoji)}
        />
        {user ? (
          <button
            type="button"
            className="text-button text-button-quiet"
            onClick={() => setReporting((open) => !open)}
          >
            Report
          </button>
        ) : null}
      </div>
      {reporting ? (
        <ReportForm
          label="Why are you reporting this pin?"
          onCancel={() => setReporting(false)}
          onSubmit={async (reason) => {
            await onReportPin(reason)
            setReporting(false)
          }}
        />
      ) : null}
      {commentsError ? <p className="form-error">{commentsError}</p> : null}
      <hr className="sheet-divider" />
      <CommentThread
        comments={comments}
        user={user}
        commentsClosed={pin.commentsClosed}
        nextOffset={nextOffset}
        commentReactions={commentReactions}
        onLoadMore={onLoadMore}
        onAddComment={onAddComment}
        onReactComment={onReactComment}
        onReportComment={onReportComment}
      />
    </article>
  )
}