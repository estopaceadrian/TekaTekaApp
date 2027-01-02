import { distanceKm, formatDistance, type Coordinates } from '../location'
import type { LoginReason, PublicUser } from '../auth'
import type {
  CommentView,
  PinConfirmStats,
  PinVoteStats,
  ReactionCount,
  ReactionEmoji,
} from '../social'
import { useEffect, useRef, useState } from 'react'
import { CommentThread } from './CommentThread'
import { PinConfirmBar } from './PinConfirmBar'
import { PinVoteBar } from './PinVoteBar'
import { ReactionBar } from './ReactionBar'
import { ReportForm } from './ReportForm'
import { formatPinCategory } from './categoryLabels'
import { formatPinWhen } from './format'
import { PinPhoto } from './PinPhoto'
import type { SharedPin } from './types'
import { NEARBY_CONFIRM_KM } from '../../../shared/config.ts'
import { ConfirmQuestion } from './ConfirmQuestion'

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
  onAddComment: (body: string, parentId: string | null, image: File | null) => Promise<void>
  onReactPin: (emoji: ReactionEmoji) => Promise<void>
  onReactComment: (commentId: string, emoji: ReactionEmoji) => Promise<void>
  onReportPin: (reason: string) => Promise<void>
  onReportComment: (commentId: string, reason: string) => Promise<void>
  confirmations: PinConfirmStats | null
  confirmBusy: boolean
  confirmToast: string | null
  onConfirmPin: () => Promise<void>
  votes: PinVoteStats | null
  voteBusy: boolean
  voteError: string | null
  onVotePin: (value: 1 | -1) => Promise<void>
  onUpdateDetails: (details: string) => Promise<void>
  onAddPhoto: (image: File) => Promise<void>
  onLogin: (reason?: LoginReason) => void
  confirmQuestion?: boolean
  onConfirmQuestion?: (answer: 'yes' | 'no' | 'skip') => void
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
  votes,
  voteBusy,
  voteError,
  onVotePin,
  onUpdateDetails,
  onAddPhoto,
  onLogin,
  confirmQuestion = false,
  onConfirmQuestion,
}: PostCardProps) {
  const [reporting, setReporting] = useState(false)
  const [changing, setChanging] = useState(false)
  const [draftDetails, setDraftDetails] = useState(pin.details)
  const [changeError, setChangeError] = useState<string | null>(null)
  const [changeBusy, setChangeBusy] = useState(false)
  const [photoError, setPhotoError] = useState<string | null>(null)
  const [photoBusy, setPhotoBusy] = useState(false)
  const isAuthor = user != null && pin.authorId != null && user.id === pin.authorId
  const nearby = origin != null && distanceKm(origin, pin) <= NEARBY_CONFIRM_KM
  const questionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!confirmQuestion) return
    questionRef.current?.scrollIntoView({ block: 'nearest' })
  }, [confirmQuestion])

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
      ) : isAuthor ? (
        <label className="pin-photo-later">
          Add photo · +5 EXP
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={photoBusy}
            onChange={(event) => {
              const file = event.target.files?.[0]
              event.target.value = ''
              if (!file) return
              setPhotoBusy(true)
              setPhotoError(null)
              void onAddPhoto(file)
                .catch((error: unknown) => {
                  setPhotoError(error instanceof Error ? error.message : 'Could not save the photo.')
                })
                .finally(() => setPhotoBusy(false))
            }}
          />
          <span className="pin-hint">Photo of this place. No faces, no plates, no screenshots.</span>
        </label>
      ) : null}
      {photoError ? <p className="form-error">{photoError}</p> : null}
      <div className="pin-confirm-stack">
        {confirmQuestion && onConfirmQuestion ? (
          <div ref={questionRef}>
            <ConfirmQuestion onAnswer={onConfirmQuestion} />
          </div>
        ) : null}
        <p className="pin-confirm-evidence">
          {pin.imageUrl
            ? 'Check the photo. Confirm if this place is still accurate.'
            : 'No photo on this pin. Confirm from the details if the place is still accurate.'}
        </p>
        <PinConfirmBar
          authorId={pin.authorId}
          user={user}
          stats={confirmations}
          busy={confirmBusy}
          toast={confirmToast}
          nearby={nearby}
          changing={changing}
          onConfirm={() => void onConfirmPin()}
          onChanged={() => {
            if (!user) {
              onLogin('update')
              return
            }
            setDraftDetails(pin.details)
            setChanging(true)
          }}
          onLogin={() => onLogin('confirm')}
        />
      </div>
      {changing ? (
        <form
          className="pin-change-form"
          onSubmit={(event) => {
            event.preventDefault()
            const details = draftDetails.trim()
            if (!details) {
              setChangeError('Add details for the pin.')
              return
            }
            setChangeBusy(true)
            setChangeError(null)
            void onUpdateDetails(details)
              .then(() => setChanging(false))
              .catch((error: unknown) => {
                setChangeError(error instanceof Error ? error.message : 'Could not update the pin.')
              })
              .finally(() => setChangeBusy(false))
          }}
        >
          <label>
            Details
            <textarea
              value={draftDetails}
              maxLength={500}
              rows={3}
              onChange={(event) => setDraftDetails(event.target.value)}
            />
          </label>
          {changeError ? <p className="form-error">{changeError}</p> : null}
          <div className="pin-change-actions">
            <button type="submit" className="primary-button" disabled={changeBusy}>
              {changeBusy ? 'Saving…' : 'Save details'}
            </button>
            <button
              type="button"
              className="text-button"
              onClick={() => {
                setChanging(false)
                setDraftDetails(pin.details)
                setChangeError(null)
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <p className="map-pin-card-details">{pin.details}</p>
      )}
      <p className="map-pin-card-meta">
        {pin.authorUsername ? `${pin.authorUsername} · ` : null}
        {origin ? `${formatDistance(distanceKm(origin, pin))} · ` : null}
        {formatPinWhen(pin.createdAt)}
      </p>
      <PinVoteBar
        authorId={pin.authorId}
        user={user}
        stats={votes ?? { score: pin.score, up: 0, down: 0, mine: 0 }}
        busy={voteBusy}
        error={voteError}
        onVote={(value) => void onVotePin(value)}
        onLogin={() => onLogin('vote')}
      />
      <div className="post-card-social">
        <ReactionBar
          reactions={reactions}
          disabled={pin.commentsClosed}
          needsLogin={!user}
          onNeedLogin={() => onLogin('react')}
          onReact={(emoji) => void onReactPin(emoji)}
        />
        <button
          type="button"
          className="text-button text-button-quiet"
          onClick={() => {
            if (!user) {
              onLogin('report')
              return
            }
            setReporting((open) => !open)
          }}
        >
          Report
        </button>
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
        onLogin={() => onLogin('comment')}
      />
    </article>
  )
}
