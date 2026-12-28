import { useState } from 'react'

type LoginFormProps = {
  onLogin: (username: string, password: string) => Promise<void>
  onRegister: (username: string, password: string) => Promise<void>
}

export function LoginForm({ onLogin, onRegister }: LoginFormProps) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function submit() {
    setSaving(true)
    setError(null)
    try {
      if (mode === 'login') await onLogin(username, password)
      else await onRegister(username, password)
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Could not sign in.')
      setSaving(false)
    }
  }

  return (
    <form
      className="login-form"
      onSubmit={(event) => {
        event.preventDefault()
        void submit()
      }}
    >
      <h2 id="login-dialog-title">{mode === 'login' ? 'Log in' : 'Create account'}</h2>
      <p className="login-lede">
        {mode === 'login'
          ? 'Sign in to add pins, confirm notes, comment, and keep rewards.'
          : 'Pick a username and password to join.'}
      </p>
      <label>
        Username
        <input
          name="username"
          autoComplete="username"
          required
          value={username}
          onChange={(event) => setUsername(event.target.value)}
        />
      </label>
      <label>
        Password
        <input
          type="password"
          name="password"
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          required
          minLength={8}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </label>
      {error ? <p className="form-error">{error}</p> : null}
      <button type="submit" className="primary-button" disabled={saving}>
        {saving ? 'Saving…' : mode === 'login' ? 'Log in' : 'Register'}
      </button>
      <button
        type="button"
        className="text-button"
        onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
      >
        {mode === 'login' ? 'Need an account?' : 'Already have an account?'}
      </button>
    </form>
  )
}