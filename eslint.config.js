import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  {
    files: ['**/app/**/*.{js,jsx}'],
    rules: {
      'react-refresh/only-export-components': ['error', {
        allowConstantExport: true,
        allowExportNames: ['metadata', 'generateMetadata', 'generateStaticParams', 'revalidate', 'dynamicParams'],
      }],
    },
  },
  {
    files: ['**/src/lib/*.js', '**/app/**/*.jsx', '**/app/api/**/*.js', '**/src/supabase.js'],
    languageOptions: { globals: { process: 'readonly' } },
  },
])
