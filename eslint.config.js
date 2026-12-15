import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  // Root-level leftovers from a package install are not part of the app.
  globalIgnores([
    'dist',
    'env.mjs',
    'envs.json',
    'env-http-proxy-agent.d.ts',
    'object-in-es5-env.test.ts',
  ]),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
    rules: {
      // Deliberate patterns in this app: editable form drafts sync from fetched
      // profile data, menus close when the route changes, and provider modules
      // export a hook alongside their component. Keep these as review hints
      // instead of blocking errors.
      'react-hooks/set-state-in-effect': 'warn',
      'react-refresh/only-export-components': 'warn',
    },
  },
])
