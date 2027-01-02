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
      <a className="brand" href="/">
        <span className="brand-mark stitch-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="18" height="18">
            <path
              d="M12 3.2c-3.1 0-5.6 2.4-5.6 5.4 0 4 5.6 10.2 5.6 10.2s5.6-6.2 5.6-10.2c0-3-2.5-5.4-5.6-5.4zm0 7.4a2 2 0 1 1 0-4 2 2 0 0 1 0 4z"
              fill="currentColor"
            />
          </svg>
        </span>
        TekaTeka
      </a>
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
    </header>
  )
}
