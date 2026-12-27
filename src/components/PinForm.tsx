import { useState } from 'react'
import type { Coordinates } from '../location/places'
import type { NewPin } from '../pins/types'

type PinFormProps = {
  draftPin: Coordinates | null
  onSave: (input: NewPin, image: File | null) => Promise<void>
}

export function PinForm({ draftPin, onSave }: PinFormProps) {
  const [title, setTitle] = useState('')
  const [details, setDetails] = useState('')
  const [image, setImage] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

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
      className="pin-form"
      onSubmit={(event) => {
        event.preventDefault()
        void savePin()
      }}
    >
      <p className="pin-hint">
        {draftPin
          ? 'Pin placed. Add a title and details, then save.'
          : 'Click the map to place a pin for a place or note.'}
      </p>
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
      {formError ? <p className="form-error">{formError}</p> : null}
      <button type="submit" className="primary-button" disabled={saving}>
        {saving ? 'Saving…' : 'Save pin'}
      </button>
    </form>
  )
}
