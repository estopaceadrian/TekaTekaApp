import { Component, type ErrorInfo, type ReactNode } from 'react'
import { captureClientError } from './track'

type Props = { children: ReactNode }
type State = { failed: boolean }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: Error, _info: ErrorInfo) {
    captureClientError(error.message || 'The map hit an error.')
  }

  render() {
    if (this.state.failed) {
      return (
        <main className="location-gate">
          <h1>The map hit an error</h1>
          <p>Reload the page to try again.</p>
        </main>
      )
    }
    return this.props.children
  }
}
