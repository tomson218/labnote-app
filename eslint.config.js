import js from '@eslint/js'
import reactHooks from 'eslint-plugin-react-hooks'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  {
    ignores: [
      'node_modules',
      '.output',
      'dist',
      '.nitro',
      '.tanstack',
      'src/routeTree.gen.ts',
      'test-results',
      'playwright-report',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  reactHooks.configs.flat['recommended-latest'],
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: {
      // JSX stays flat: one ternary or one && per expression — see ai/docs/conventions.md
      'no-nested-ternary': 'error',
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      'no-restricted-syntax': [
        'error',
        {
          selector: 'JSXExpressionContainer > LogicalExpression > LogicalExpression',
          message: 'Keep JSX conditions flat: extract the condition into a const.',
        },
        {
          selector: 'JSXExpressionContainer ConditionalExpression ConditionalExpression',
          message: 'No nested ternaries in JSX: extract a component or a const.',
        },
        {
          selector: 'TSInterfaceDeclaration[id.name=/^(Create|Update).*(Input|Dto)$/]',
          message: 'Derive input types from models with Pick/Omit instead of declaring new ones.',
        },
      ],
    },
  },
)
