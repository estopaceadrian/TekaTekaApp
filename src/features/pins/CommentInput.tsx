import { useState } from 'react'

type CommentInputProps = {
  label: string
  disabled?: boolean
  onSubmit: (body: string) => Promise<void>
}

export function CommentInput({ label, disabled = false, onSubmit }: CommentInputProps) {
  const [body, setBody] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function save() {
    setSaving(true)
    setError(null)
    try {
      await onSubmit(body)
      setBody('')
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
      {error ? <p className="form-error">{error}</p> : null}
      <button type="button" className="primary-button" disabled={disabled || saving || !body.trim()} onClick={() => void save()}>
        {saving ? 'Saving…' : 'Post'}
      </button>
    </div>
  )
}