import js from '@eslint/js'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.ts'],
    // Registry templates are typechecked under the generated consumer's tsconfig.
    ignores: ['templates/**'],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.json', './packages/*/tsconfig.json'],
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/consistent-type-imports': [
        'error',
        {
          prefer: 'type-imports',
        },
      ],
      '@typescript-eslint/no-floating-promises': 'error',
    },
  },
  {
    files: ['templates/**/*.{ts,tsx}', 'packages/*/src/**/*.tsx'],
    rules: {
      // Component-only options must be removed before forwarding DOM props.
      '@typescript-eslint/no-unused-vars': ['error', { ignoreRestSiblings: true }],
    },
  },
  {
    files: ['**/*.cjs'],
    languageOptions: {
      globals: {
        module: 'readonly',
        require: 'readonly',
      },
    },
    rules: {
      '@typescript-eslint/no-require-imports': 'off',
    },
  },
  {
    ignores: [
      '**/dist/**',
      'coverage/**',
      'storybook-static/**',
      'test-results/**',
      'playwright-report/**',
      'stories/generated/**',
      // Bundled third-party declarations are checked by bundle-client-types.mjs.
      'packages/tanstack-ai/src/tanstack-client.d.ts',
      // Keep the installable gallery on the same recommended rules as a Kit app.
      'apps/*',
      '!apps/v4/',
      'apps/v4/*',
      '!apps/v4/content/',
      'apps/v4/content/*',
      '!apps/v4/content/examples/',
      'apps/v4/content/examples/*',
      '!apps/v4/content/examples/fict/',
      // Optional reference checkouts are separate projects.
      'shadcn-react/**',
      'shadcn-vue/**',
      '**/node_modules/**',
    ],
  },
)
