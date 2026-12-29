import type { PublicUser } from '../auth/types'
import type { PinConfirmStats } from '../social/types'

type PinConfirmBarProps = {
  authorId: string | null
  user: PublicUser | null
  stats: PinConfirmStats | null
  busy: boolean
  toast: string | null
  nearby: boolean
  changing: boolean
  onConfirm: () => void
  onChanged: () => void
  onLogin: () => void
}

function formatCheckedAgo(iso: string | null): string | null {
  if (!iso) return null
  const at = new Date(iso).getTime()
  if (Number.isNaN(at)) return null
  const minutes = Math.floor((Date.now() - at) / 60_000)
  if (minutes < 1) return 'Checked just now'
  if (minutes < 60) return `Checked ${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 48) return `Checked ${hours}h ago`
  const days = Math.floor(hours / 24)
  return `Checked ${days}d ago`
}

export function PinConfirmBar({
  authorId,
  user,
  stats,
  busy,
  toast,
  nearby,
  changing,
  onConfirm,
  onChanged,
  onLogin,
}: PinConfirmBarProps) {
  const checked = formatCheckedAgo(stats?.lastAt ?? null)
  const agreeLine =
    stats && stats.count > 0
      ? stats.count === 1
        ? '1 person confirmed this week'
        : `${stats.count} people confirmed this week`
      : null

  const isAuthor = user != null && authorId != null && user.id === authorId

  return (
    <section className="pin-confirm-bar" aria-label="Pin freshness">
      {toast ? (
        <p className="pin-confirm-toast" role="status">
          {toast}
        </p>
      ) : null}
      {nearby && !isAuthor && !stats?.mine ? (
        <p className="pin-confirm-nearby">You are near this pin. Still accurate?</p>
      ) : null}
      <div className="pin-confirm-row">
        {user ? (
          <button
            type="button"
            className="primary-button pin-confirm-action"
            disabled={busy || stats?.mine || isAuthor}
            onClick={() => onConfirm()}
          >
            {busy ? 'Saving…' : stats?.mine ? 'Confirmed this week' : 'Still accurate'}
          </button>
        ) : (
          <button type="button" className="primary-button pin-confirm-action" onClick={onLogin}>
            Log in to confirm
          </button>
        )}
        {user ? (
          <button
            type="button"
            className="secondary-button pin-confirm-action"
            disabled={changing}
            onClick={() => onChanged()}
          >
            {isAuthor ? 'Update details' : 'It changed'}
          </button>
        ) : (
          <button type="button" className="secondary-button pin-confirm-action" onClick={onLogin}>
            Log in to update
          </button>
        )}
        <ConfirmHint user={user} isAuthor={isAuthor} />
      </div>
      {agreeLine ? <p className="pin-confirm-meta">{agreeLine}</p> : null}
      {checked ? <p className="pin-confirm-meta">{checked}</p> : null}
    </section>
  )
}

function ConfirmHint({
  user,
  isAuthor,
}: {
  user: PublicUser | null
  isAuthor: boolean
}) {
  if (!user) {
    return <p className="pin-confirm-hint">Confirmations earn 2 EXP this week.</p>
  }
  if (isAuthor) {
    return <p className="pin-confirm-hint">Others can confirm your pin is still right.</p>
  }
  return <p className="pin-confirm-hint">One confirm per pin per week · +2 EXP</p>
}