import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  define: {
    global: 'globalThis',
  },
  test: {
    include: ['src/**/*.test.{ts,tsx}'], // e2e/ belongs to Playwright
    env: { VITE_API_URL: 'http://localhost:8080' }, // .env is not in git, and msw answers every request
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.ts',
  },
})