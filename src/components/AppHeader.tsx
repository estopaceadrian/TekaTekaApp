import type { PublicUser } from '../features/auth/types'
import { UserBadgeStrip } from '../features/gamification'

type AppHeaderProps = {
  user?: PublicUser | null
  onOpenLogin?: () => void
  onLogout?: () => void
  onOpenRewards?: () => void
}

export function AppHeader({
  user = null,
  onOpenLogin,
  onLogout,
  onOpenRewards,
}: AppHeaderProps) {
  return (
    <header className="topbar">
      <a className="brand" href="/">
        <span className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 32 32" width="28" height="28">
            <circle cx="16" cy="16" r="15" fill="#1f8a4c" />
            <path
              d="M16 7.5c-3.4 0-6.1 2.6-6.1 5.9 0 4.4 6.1 11.1 6.1 11.1s6.1-6.7 6.1-11.1c0-3.3-2.7-5.9-6.1-5.9zm0 8.1a2.2 2.2 0 1 1 0-4.4 2.2 2.2 0 0 1 0 4.4z"
              fill="#fff"
            />
          </svg>
        </span>
        TekaTeka
      </a>
      {onOpenLogin && onLogout ? (
        <div className="topbar-actions">
          {user ? (
            <>
              <button
                type="button"
                className="user-profile-chip"
                onClick={onOpenRewards}
                aria-label={`Open rewards for ${user.username}`}
              >
                <span className="user-chip">
                  {user.username}
                  <span className="user-points" aria-label={`${user.points} points`}>
                    {user.points} pts
                  </span>
                </span>
                <UserBadgeStrip badges={user.badges ?? []} compact />
              </button>
              <button type="button" className="secondary-button" onClick={onLogout}>
                Log out
              </button>
            </>
          ) : (
            <button type="button" className="primary-button primary-button-compact" onClick={onOpenLogin}>
              Log in
            </button>
          )}
        </div>
      ) : (
        <p className="topbar-note">Philippines map</p>
      )}
    </header>
  )
}