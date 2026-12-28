import { useState } from 'react'

type ReportFormProps = {
  label: string
  onSubmit: (reason: string) => Promise<void>
  onCancel: () => void
}

export function ReportForm({ label, onSubmit, onCancel }: ReportFormProps) {
  const [reason, setReason] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function save() {
    const text = reason.trim()
    if (!text) {
      setError('Write a short reason.')
      return
    }
    setSaving(true)
    setError(null)
    try {
      await onSubmit(text)
    } catch (submitError) {
      setSaving(false)
      setError(submitError instanceof Error ? submitError.message : 'Could not send the report.')
    }
  }

  return (
    <form
      className="report-form"
      onSubmit={(event) => {
        event.preventDefault()
        void save()
      }}
    >
      <label>
        {label}
        <textarea
          value={reason}
          maxLength={500}
          rows={2}
          disabled={saving}
          onChange={(event) => setReason(event.target.value)}
        />
      </label>
      {error ? <p className="form-error">{error}</p> : null}
      <div className="report-form-actions">
        <button type="submit" className="primary-button primary-button-compact" disabled={saving}>
          {saving ? 'Sending…' : 'Send report'}
        </button>
        <button type="button" className="text-button" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
      </div>
    </form>
  )
}
