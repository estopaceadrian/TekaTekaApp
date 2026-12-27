import { useMemo, useState } from 'react'
import { formatDistance, type Coordinates } from '../location'
import {
  duplicatePinError,
  findDuplicatePin,
  listNearbyPins,
  placeKey,
  SAME_SPOT_RADIUS_M,
} from './duplicates'
import type { NewPin, SharedPin } from './types'

type PinFormProps = {
  draftPin: Coordinates | null
  pins: SharedPin[]
  onSave: (input: NewPin, image: File | null) => Promise<void>
  onCancel: () => void
}

export function PinForm({ draftPin, pins, onSave, onCancel }: PinFormProps) {
  const [title, setTitle] = useState('')
  const [details, setDetails] = useState('')
  const [image, setImage] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const nearbyPins = useMemo(
    () => (draftPin ? listNearbyPins(draftPin, pins) : []),
    [draftPin, pins],
  )
  const duplicatePin = draftPin
    ? findDuplicatePin({ title, lat: draftPin.lat, lng: draftPin.lng }, pins)
    : null

  function chooseImage(file: File | null) {
    if (imagePreview) URL.revokeObjectURL(imagePreview)
    if (!file) {
      setImage(null)
      setImagePreview(null)
      return
    }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setFormError('Use a JPEG, PNG, or WebP image.')
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setFormError('Keep the image under 2 MB.')
      return
    }
    setFormError(null)
    setImage(file)
    setImagePreview(URL.createObjectURL(file))
  }

  async function savePin() {
    if (!draftPin) {
      setFormError('Click the map to place the pin.')
      return
    }
    if (duplicatePin) {
      setFormError(duplicatePinError(duplicatePin))
      return
    }

    setSaving(true)
    setFormError(null)
    try {
      await onSave(
        {
          title,
          details,
          lat: draftPin.lat,
          lng: draftPin.lng,
        },
        image,
      )
    } catch (saveError) {
      setSaving(false)
      setFormError(saveError instanceof Error ? saveError.message : 'Could not save the pin.')
    }
  }

  return (
    <form
      className="pin-form map-pin-form"
      onSubmit={(event) => {
        event.preventDefault()
        void savePin()
      }}
    >
      <div className="map-pin-form-head">
        <h2>New pin</h2>
        <button type="button" className="text-button" onClick={onCancel}>
          Cancel
        </button>
      </div>
      <p className="pin-hint">Check nearby pins, then add a title and details.</p>
      <section className="pin-verify" aria-label="Nearby pins">
        <h3>Nearby pins</h3>
        {nearbyPins.length === 0 ? (
          <p className="pin-hint">No pins within 500 m.</p>
        ) : (
          <ul>
            {nearbyPins.map((pin) => {
              const sameTitle =
                Boolean(title.trim()) &&
                placeKey(pin.title) === placeKey(title)
              const sameSpot = pin.distanceKm * 1000 <= SAME_SPOT_RADIUS_M
              return (
                <li
                  key={pin.id}
                  className={
                    sameTitle || sameSpot ? 'pin-verify-item is-match' : 'pin-verify-item'
                  }
                >
                  <span className="place-name">{pin.title}</span>
                  <span className="place-meta">{pin.details}</span>
                  <span className="place-meta">{formatDistance(pin.distanceKm)}</span>
                </li>
              )
            })}
          </ul>
        )}
      </section>
      <label>
        Title
        <input
          value={title}
          maxLength={80}
          onChange={(event) => setTitle(event.target.value)}
        />
      </label>
      <label>
        Details
        <textarea
          value={details}
          maxLength={500}
          rows={3}
          onChange={(event) => setDetails(event.target.value)}
        />
      </label>
      <label>
        Image
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(event) => {
            chooseImage(event.target.files?.[0] ?? null)
          }}
        />
      </label>
      {imagePreview ? (
        <img className="pin-image-preview" src={imagePreview} alt="" />
      ) : null}
      {duplicatePin ? (
        <p className="form-error">{duplicatePinError(duplicatePin)}</p>
      ) : null}
      {formError && !duplicatePin ? <p className="form-error">{formError}</p> : null}
      <button
        type="submit"
        className="primary-button"
        disabled={saving || Boolean(duplicatePin)}
      >
        {saving ? 'Saving…' : 'Save pin'}
      </button>
    </form>
  )
}
