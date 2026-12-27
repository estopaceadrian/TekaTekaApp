import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { pinsApi } from './server/pinsApi.ts'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), pinsApi()],
})
