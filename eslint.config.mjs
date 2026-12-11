import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import globals from 'globals';
export default [
  {
    ignores: [
      'node_modules/**',
      'allure-results/**',
      'test-results/**',
      'playwright-report/**',
      'allure-report/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  { files: ['**/*.{ts,mjs,js}'], languageOptions: { globals: globals.node } },
  {
    files: ['performance/*.js'],
    languageOptions: { globals: { __ENV: 'readonly' } },
  },
];
