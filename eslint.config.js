// Project conventions are enforced here — see ai/docs/conventions.md for the reasons.
import js from '@eslint/js'
import reactHooks from 'eslint-plugin-react-hooks'
import globals from 'globals'
import tseslint from 'typescript-eslint'

const MUTATING_ARRAY_METHODS = '/^(push|pop|shift|unshift|splice|sort|reverse)$/'

// handle + what it is about + the event: handleAddExaminationClick, handleVisitSubmit, handleExamTypeChange.
const HANDLER_NAME =
	'/^handle[A-Z][A-Za-z]*(Click|Change|Submit|KeyDown|Pick|Deleted|Request|Select|Toggle|Blur|Focus|Input)$/'

const conventions = [
	{
		selector: 'ForStatement, ForInStatement, ForOfStatement, WhileStatement, DoWhileStatement',
		message: 'Use array methods (map, filter, reduce, find, some…) instead of loops.',
	},
	{
		selector: "VariableDeclaration[kind='let']",
		message: 'Avoid `let`: compute the value with a function or an expression and use `const`.',
	},
	{
		selector: 'ImportNamespaceSpecifier',
		message: 'Avoid `import * as`: import the names you use.',
	},
	{
		selector: `CallExpression[callee.property.name=${MUTATING_ARRAY_METHODS}]`,
		message: 'Do not mutate arrays: use toSorted, toReversed, toSpliced, with, or spread copies.',
	},
	{
		selector: "CallExpression[callee.property.name='then']",
		message: 'Use async/await with try…catch instead of .then().',
	},
	{
		selector: 'JSXExpressionContainer > ConditionalExpression[alternate.type="Literal"][alternate.value=null]',
		message: 'Use `condition && <Element />` instead of a ternary that returns null.',
	},
	{
		selector: 'JSXExpressionContainer > LogicalExpression > LogicalExpression',
		message: 'Keep JSX conditions flat: extract the condition into a const.',
	},
	{
		selector: 'JSXExpressionContainer ConditionalExpression ConditionalExpression',
		message: 'No nested ternaries in JSX: extract a component or a const.',
	},
	{
		selector: `FunctionDeclaration[id.name=/^handle/]:not([id.name=${HANDLER_NAME}])`,
		message: 'Name handlers handle<Subject><Event>, e.g. handleAddExaminationClick or handleVisitSubmit.',
	},
	{
		selector:
			'JSXAttribute[name.name=/^on[A-Z]/] > JSXExpressionContainer > Identifier:not([name=/^(handle|on)[A-Z]/])',
		message:
			'Pass a handler named handle<Subject><Event> (or a received on… prop), e.g. handleAddExaminationClick.',
	},
	{
		selector:
			'JSXAttribute[name.name=/^on[A-Z]/] > JSXExpressionContainer > ArrowFunctionExpression:not([body.callee.name=/^handle[A-Z]/])',
		message: 'Move inline event logic into a named handler, e.g. handleAddExaminationClick.',
	},
	{
		selector: `CallExpression[callee.name='handleSubmit'] > Identifier:not([name='handleSubmit']):not([name=${HANDLER_NAME}])`,
		message: 'Name form submit handlers handle<Subject>Submit, e.g. handleVisitSubmit.',
	},
	{
		selector: 'TSInterfaceDeclaration[id.name=/^(Create|Update).*(Input|Dto)$/]',
		message: 'Derive input types from models with Pick/Omit instead of declaring new ones.',
	},
]

export default tseslint.config(
	{
		ignores: [
			'node_modules',
			'.output',
			'dist',
			'.nitro',
			'.tanstack',
			'coverage',
			'src/routeTree.gen.ts',
			'test-results',
			'playwright-report',
			'public/ocr',
			// Third-party Impeccable skill, replaced by `npx impeccable update`.
			'.claude/skills/impeccable',
		],
	},
	js.configs.recommended,
	...tseslint.configs.recommended,
	reactHooks.configs.flat['recommended-latest'],
	{
		languageOptions: { globals: { ...globals.browser, ...globals.node } },
		rules: {
			eqeqeq: ['error', 'always'],
			'prefer-const': 'error',
			'no-var': 'error',
			'no-nested-ternary': 'error',
			complexity: ['error', { max: 6 }],
			'no-param-reassign': ['error', { props: true }],
			'@typescript-eslint/consistent-type-imports': 'error',
			'@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
			'no-restricted-imports': [
				'error',
				{ patterns: [{ group: ['./*', '../*'], message: 'Use the `@/` alias instead of relative imports.' }] },
			],
			'no-restricted-syntax': ['error', ...conventions],
		},
	},
	{
		// Root config files live outside src and cannot use the `@/` alias.
		files: ['*.config.ts', '*.config.js'],
		rules: { 'no-restricted-imports': 'off' },
	},
)
