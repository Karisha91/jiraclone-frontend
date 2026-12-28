import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  // handoff/ is reading material. mockServiceWorker.js is written by msw.
  globalIgnores(['dist', 'handoff', 'public/mockServiceWorker.js']),
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
  {
    // Only tests load these, so they need no fast refresh
    files: ['src/test/**'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
])
