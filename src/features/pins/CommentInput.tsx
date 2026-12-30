import { useState } from 'react'

type CommentInputProps = {
  label: string
  disabled?: boolean
  onSubmit: (body: string, image: File | null) => Promise<void>
}

export function CommentInput({ label, disabled = false, onSubmit }: CommentInputProps) {
  const [body, setBody] = useState('')
  const [image, setImage] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  function chooseImage(file: File | null) {
    if (preview) URL.revokeObjectURL(preview)
    if (!file) {
      setImage(null)
      setPreview(null)
      return
    }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Use a JPEG, PNG, or WebP image.')
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('Keep the image under 2 MB.')
      return
    }
    setError(null)
    setImage(file)
    setPreview(URL.createObjectURL(file))
  }

  async function save() {
    if (!body.trim() && !image) {
      setError('Write a comment or add a photo.')
      return
    }
    setSaving(true)
    setError(null)
    try {
      await onSubmit(body, image)
      setBody('')
      chooseImage(null)
      setSaving(false)
    } catch (submitError) {
      setSaving(false)
      setError(submitError instanceof Error ? submitError.message : 'Could not save.')
    }
  }

  return (
    <div className="comment-input">
      <label>
        {label}
        <textarea
          value={body}
          maxLength={500}
          rows={2}
          disabled={disabled || saving}
          onChange={(event) => setBody(event.target.value)}
        />
      </label>
      <label className="comment-photo-pick">
        Add photo
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={disabled || saving}
          onChange={(event) => {
            chooseImage(event.target.files?.[0] ?? null)
            event.target.value = ''
          }}
        />
      </label>
      {preview ? (
        <img className="comment-image-preview" src={preview} alt="Selected comment photo" />
      ) : null}
      <p className="pin-hint">Photo of this place. No faces, no plates, no screenshots.</p>
      {error ? <p className="form-error">{error}</p> : null}
      <button
        type="button"
        className="primary-button"
        disabled={disabled || saving || (!body.trim() && !image)}
        onClick={() => void save()}
      >
        {saving ? 'Saving…' : 'Post'}
      </button>
    </div>
  )
}
