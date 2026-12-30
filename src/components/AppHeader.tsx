import type { PublicUser } from '../features/auth'
import { PlayerHud, type RewardsView } from '../features/gamification'

export type AppSection = 'map' | 'week' | 'rewards'

type AppHeaderProps = {
  user?: PublicUser | null
  rewards?: RewardsView | null
  section?: AppSection
  onOpenLogin?: () => void
  onLogout?: () => void
  onOpenRewards?: () => void
  onSectionChange?: (section: AppSection) => void
}

const SECTIONS: Array<{ id: AppSection; label: string }> = [
  { id: 'map', label: 'Map' },
  { id: 'week', label: 'This week' },
  { id: 'rewards', label: 'Rewards' },
]

export function AppHeader({
  user = null,
  rewards = null,
  section,
  onOpenLogin,
  onLogout,
  onOpenRewards,
  onSectionChange,
}: AppHeaderProps) {
  return (
    <header className="topbar">
      <div className="topbar-main">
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
        {user ? (
          <div className="topbar-actions">
            <PlayerHud
              user={user}
              rewards={rewards}
              onOpenRewards={onOpenRewards ?? (() => undefined)}
            />
            {onLogout ? (
              <button type="button" className="secondary-button" onClick={onLogout}>
                Log out
              </button>
            ) : null}
          </div>
        ) : onOpenLogin ? (
          <div className="topbar-actions">
            <button type="button" className="primary-button primary-button-compact" onClick={onOpenLogin}>
              Log in
            </button>
          </div>
        ) : (
          <p className="topbar-note">Philippines map</p>
        )}
      </div>
      {user && section && onSectionChange ? (
        <nav className="section-nav" aria-label="App sections">
          {SECTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={section === item.id ? 'section-nav-item is-active' : 'section-nav-item'}
              aria-current={section === item.id ? 'page' : undefined}
              onClick={() => onSectionChange(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
      ) : null}
    </header>
  )
}
