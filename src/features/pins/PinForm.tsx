import { useMemo, useState } from 'react'
import { formatDistance, type Coordinates } from '../location'
import {
  duplicatePinError,
  findDuplicatePin,
  listNearbyPins,
  placeKey,
  SAME_SPOT_RADIUS_M,
} from './duplicates'
import { PIN_CATEGORIES } from '../../../shared/pins/categories'
import { formatPinCategory } from './categoryLabels'
import type { NewPin, SharedPin } from './types'

type PinFormProps = {
  draftPin: Coordinates | null
  pins: SharedPin[]
  pendingPin?: SharedPin | null
  onSave: (input: NewPin, image: File | null) => Promise<void>
  onCancel: () => void
}

export function PinForm({
  draftPin,
  pins,
  pendingPin = null,
  onSave,
  onCancel,
}: PinFormProps) {
  const [category, setCategory] = useState('')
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
  const duplicatePin =
    draftPin && !pendingPin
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
    if (pendingPin && !image) {
      setFormError('Add the photo to finish this pin.')
      return
    }
    if (!pendingPin && !category) {
      setFormError('Choose a category.')
      return
    }

    setSaving(true)
    setFormError(null)
    try {
      await onSave(
        {
          category: (pendingPin?.category ?? category) as NewPin['category'],
          title: pendingPin?.title ?? title,
          details: pendingPin?.details ?? details,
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
              const titleKey = placeKey(title)
              const sameTitle = Boolean(titleKey) && placeKey(pin.title) === titleKey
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
        Category
        <select
          required
          value={pendingPin?.category ?? category}
          disabled={Boolean(pendingPin)}
          onChange={(event) => setCategory(event.target.value)}
        >
          <option value="">Choose one</option>
          {PIN_CATEGORIES.map((name) => (
            <option key={name} value={name}>
              {formatPinCategory(name)}
            </option>
          ))}
        </select>
      </label>
      <label>
        Title
        <input
          value={pendingPin?.title ?? title}
          maxLength={80}
          required={!pendingPin}
          disabled={Boolean(pendingPin)}
          placeholder="Place name"
          onChange={(event) => setTitle(event.target.value)}
        />
      </label>
      <label>
        Details
        <textarea
          value={pendingPin?.details ?? details}
          maxLength={500}
          rows={3}
          required={!pendingPin}
          disabled={Boolean(pendingPin)}
          placeholder="What should people know about this place?"
          onChange={(event) => setDetails(event.target.value)}
        />
      </label>
      <label>
        Photo (optional)
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(event) => {
            chooseImage(event.target.files?.[0] ?? null)
          }}
        />
      </label>
      {imagePreview ? (
        <img className="pin-image-preview" src={imagePreview} alt="Selected pin photo" />
      ) : (
        <p className="pin-hint">A photo of this place helps others confirm it.</p>
      )}
      {pendingPin ? (
        <p className="pin-hint">The pin is saved. Retry the photo to finish.</p>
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
        {saving
          ? 'Saving…'
          : pendingPin
            ? image
              ? 'Retry photo · +5 EXP'
              : 'Retry photo'
            : image
              ? 'Save pin · +15 EXP'
              : 'Save pin · +10 EXP'}
      </button>
    </form>
  )
}
