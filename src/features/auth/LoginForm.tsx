import { useState } from 'react'

export type LoginReason =
  | 'confirm'
  | 'add'
  | 'vote'
  | 'update'
  | 'react'
  | 'comment'
  | 'report'
  | 'rewards'
  | null

type LoginFormProps = {
  reason?: LoginReason
  onLogin: (username: string, password: string) => Promise<void>
  onRegister: (username: string, password: string) => Promise<void>
}

function loginLede(reason: LoginReason, mode: 'login' | 'register') {
  if (mode === 'register') return 'Pick a username and password to keep your score.'
  if (reason === 'confirm') return 'Log in to confirm this pin.'
  if (reason === 'add') return 'Log in to add a pin.'
  if (reason === 'vote') return 'Log in to vote on this pin.'
  if (reason === 'update') return 'Log in to update this pin.'
  if (reason === 'react') return 'Log in to react.'
  if (reason === 'comment') return 'Log in to comment.'
  if (reason === 'report') return 'Log in to report.'
  if (reason === 'rewards') return 'Log in to see rewards.'
  return 'Log in to rate, add a pin, or comment.'
}

export function LoginForm({ reason = null, onLogin, onRegister }: LoginFormProps) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [showPassword, setShowPassword] = useState(false)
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

  function switchMode(next: 'login' | 'register') {
    setMode(next)
    setError(null)
  }

  return (
    <form
      className="login-form"
      onSubmit={(event) => {
        event.preventDefault()
        void submit()
      }}
    >
      <div className="login-mode" role="tablist" aria-label="Account">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'login'}
          className={mode === 'login' ? 'login-mode-item is-active' : 'login-mode-item'}
          onClick={() => switchMode('login')}
        >
          Log in
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'register'}
          className={mode === 'register' ? 'login-mode-item is-active' : 'login-mode-item'}
          onClick={() => switchMode('register')}
        >
          Create account
        </button>
      </div>
      <h2 id="login-dialog-title">{mode === 'login' ? 'Log in' : 'Create account'}</h2>
      <p className="login-lede">{loginLede(reason, mode)}</p>
      <label>
        Username
        <input
          name="username"
          autoComplete="username"
          autoFocus
          required
          minLength={mode === 'register' ? 3 : undefined}
          maxLength={20}
          placeholder="Username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
        />
      </label>
      {mode === 'register' ? (
        <p className="login-hint">3–20 letters, numbers, or underscore.</p>
      ) : null}
      <label>
        Password
        <span className="password-field">
          <input
            type={showPassword ? 'text' : 'password'}
            name="password"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            required
            minLength={8}
            placeholder={mode === 'register' ? '8 or more characters' : 'Password'}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <button
            type="button"
            className="password-toggle"
            aria-pressed={showPassword}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            onClick={() => setShowPassword((open) => !open)}
          >
            {showPassword ? <EyeOffIcon /> : <EyeIcon />}
          </button>
        </span>
      </label>
      {error ? <p className="form-error">{error}</p> : null}
      <button type="submit" className="primary-button" disabled={saving}>
        {saving ? 'Saving…' : mode === 'login' ? 'Log in' : 'Register'}
      </button>
    </form>
  )
}

function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path
        d="M2.4 12S6 5.8 12 5.8 21.6 12 21.6 12 18 18.2 12 18.2 2.4 12 2.4 12Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="12" cy="12" r="2.6" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  )
}

function EyeOffIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path
        d="M3 3.8 20.2 21M9.9 6.2A9.4 9.4 0 0 1 12 5.8c6 0 9.6 6.2 9.6 6.2a16 16 0 0 1-3.1 3.7M6.4 8.1A15.4 15.4 0 0 0 2.4 12S6 18.2 12 18.2c1.3 0 2.5-.3 3.6-.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  )
}
