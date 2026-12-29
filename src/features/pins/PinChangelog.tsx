import { formatPinWhen } from './format'
import type { PinChangelogEntry } from './types'

type PinChangelogProps = {
  entries: PinChangelogEntry[]
}

export function PinChangelog({ entries }: PinChangelogProps) {
  return (
    <section className="pin-changelog" aria-labelledby="pin-changelog-title">
      <header className="pin-changelog-head">
        <h2 className="pin-changelog-title" id="pin-changelog-title">
          Changelog
        </h2>
        <p className="pin-changelog-meta">Pin changes in this area</p>
      </header>
      {entries.length === 0 ? (
        <p className="pin-changelog-empty">No pin changes here.</p>
      ) : (
        <ul className="pin-changelog-list">
          {entries.map((entry) => (
            <li key={entry.id} className="pin-changelog-row">
              <span className="pin-changelog-name">{entry.title}</span>
              <span className="pin-changelog-reason">
                {changelogReason(entry.reason)} · {formatPinWhen(entry.createdAt)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function changelogReason(reason: string) {
  if (reason === 'votes') return 'Removed due to votes'
  if (reason === 'updated') return 'Details updated'
  return 'Removed'
}
