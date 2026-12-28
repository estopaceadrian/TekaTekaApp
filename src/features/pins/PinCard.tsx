import { distanceKm, formatDistance, type Coordinates } from '../location'
import { formatAddedAt } from './format'
import type { SharedPin } from './types'

type PinCardProps = {
  pin: SharedPin
  origin: Coordinates | null
  onClose: () => void
}

export function PinCard({ pin, origin, onClose }: PinCardProps) {
  return (
    <article className="map-pin-card" aria-label={pin.title}>
      <div className="map-pin-card-head">
        <h2>{pin.title}</h2>
        <button type="button" className="text-button" onClick={onClose}>
          Close
        </button>
      </div>
      {pin.imageUrl ? (
        <img className="map-pin-card-image" src={pin.imageUrl} alt={`Photo of ${pin.title}`} />
      ) : null}
      <p className="map-pin-card-details">{pin.details}</p>
      <p className="map-pin-card-meta">
        {origin ? `${formatDistance(distanceKm(origin, pin))} · ` : null}
        {formatAddedAt(pin.createdAt)}
      </p>
    </article>
  )
}
