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
          <span className="brand-mark stitch-mark">
            <svg viewBox="0 0 24 24" width="28" height="28">
              <path
                d="M12 3.2c-3.1 0-5.6 2.4-5.6 5.4 0 4 5.6 10.2 5.6 10.2s5.6-6.2 5.6-10.2c0-3-2.5-5.4-5.6-5.4zm0 7.4a2 2 0 1 1 0-4 2 2 0 0 1 0 4z"
                fill="currentColor"
              />
            </svg>
          </span>
        </span>
        <h1>TekaTeka</h1>
        <p className="landing-lede">Log in or create an account. Then allow location or browse Metro Manila.</p>
        <LoginForm onLogin={onLogin} onRegister={onRegister} />
      </main>
    </div>
  )
}
