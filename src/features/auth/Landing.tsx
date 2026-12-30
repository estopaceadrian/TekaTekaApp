import { LoginForm } from './LoginForm'

type LandingProps = {
  onLogin: (username: string, password: string) => Promise<void>
  onRegister: (username: string, password: string) => Promise<void>
}

export function Landing({ onLogin, onRegister }: LandingProps) {
  return (
    <div className="app-shell landing-shell">
      <main className="landing">
        <span className="landing-mark" aria-hidden="true">
          <svg viewBox="0 0 32 32" width="72" height="72">
            <circle cx="16" cy="16" r="15" fill="#1f8a4c" />
            <path
              d="M16 7.5c-3.4 0-6.1 2.6-6.1 5.9 0 4.4 6.1 11.1 6.1 11.1s6.1-6.7 6.1-11.1c0-3.3-2.7-5.9-6.1-5.9zm0 8.1a2.2 2.2 0 1 1 0-4.4 2.2 2.2 0 0 1 0 4.4z"
              fill="#fff"
            />
          </svg>
        </span>
        <h1>TekaTeka</h1>
        <p className="landing-lede">Log in or create an account. The map opens after your area is known.</p>
        <LoginForm onLogin={onLogin} onRegister={onRegister} />
      </main>
    </div>
  )
}
