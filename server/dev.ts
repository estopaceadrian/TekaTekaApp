import { spawn } from 'node:child_process'

const api = spawn(process.execPath, ['--watch', 'server/index.ts'], {
  stdio: 'inherit',
  env: process.env,
})

const web = spawn(process.execPath, ['node_modules/vite/bin/vite.js'], {
  stdio: 'inherit',
  env: process.env,
})

function shutdown(code = 0) {
  api.kill('SIGTERM')
  web.kill('SIGTERM')
  process.exit(code)
}

process.on('SIGINT', () => shutdown(0))
process.on('SIGTERM', () => shutdown(0))

api.on('exit', (code) => {
  if (code && code !== 0) shutdown(code)
})

web.on('exit', (code) => {
  shutdown(code ?? 0)
})
