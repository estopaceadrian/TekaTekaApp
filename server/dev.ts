import { spawn } from 'node:child_process'
import net from 'node:net'

function portInUse(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = net.connect({ host: '127.0.0.1', port }, () => {
      socket.end()
      resolve(true)
    })
    socket.on('error', () => resolve(false))
  })
}

const apiAlreadyRunning = await portInUse(8787)
const webAlreadyRunning = await portInUse(5173)

const api = apiAlreadyRunning
  ? null
  : spawn(process.execPath, ['--watch', 'server/index.ts'], {
      stdio: 'inherit',
      env: process.env,
    })

if (apiAlreadyRunning) {
  console.log('Pins API already running on http://127.0.0.1:8787')
}

const web = webAlreadyRunning
  ? null
  : spawn(process.execPath, ['node_modules/vite/bin/vite.js'], {
      stdio: 'inherit',
      env: process.env,
    })

if (webAlreadyRunning) {
  console.log('Vite already running on http://127.0.0.1:5173')
}

function shutdown(code = 0) {
  api?.kill('SIGTERM')
  web?.kill('SIGTERM')
  process.exit(code)
}

process.on('SIGINT', () => shutdown(0))
process.on('SIGTERM', () => shutdown(0))

api?.on('exit', (code) => {
  if (code && code !== 0) shutdown(code)
})

web?.on('exit', (code) => {
  shutdown(code ?? 0)
})

if (!api && !web) {
  console.log('Open http://localhost:5173')
}
