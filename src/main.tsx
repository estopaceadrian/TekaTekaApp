import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './stitch-components.css'
import App from './App.tsx'
import { ErrorBoundary, markSimulatedFromUrl } from './features/analytics'

markSimulatedFromUrl()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)
