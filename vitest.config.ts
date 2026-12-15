import viteReact from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
	plugins: [viteReact()],
	resolve: { tsconfigPaths: true },
	test: {
		coverage: {
			provider: 'v8',
			reporter: ['text-summary', 'json-summary', 'html'],
			// Logic and components. Routes, server functions and the auth server config run only
			// inside the real server, so the Playwright e2e suite covers them instead.
			include: ['src/features/**/*.{ts,tsx}', 'src/shared/**/*.{ts,tsx}'],
			exclude: [
				'src/shared/ui/**',
				'src/**/types/**',
				'src/features/*/server/*-functions.ts',
				'src/features/auth/server/**',
				'src/features/auth/lib/auth.ts',
				'src/features/auth/lib/google-provider.ts',
			],
			thresholds: { lines: 80, statements: 80, functions: 80, branches: 80 },
		},
		projects: [
			{
				extends: true,
				test: {
					name: 'unit',
					environment: 'jsdom',
					include: ['tests/unit/**/*.test.{ts,tsx}'],
					setupFiles: ['tests/setup/unit.ts'],
				},
			},
			{
				extends: true,
				test: {
					name: 'integration',
					environment: 'node',
					include: ['tests/integration/**/*.test.ts'],
					globalSetup: ['tests/setup/integration-global.ts'],
					setupFiles: ['tests/setup/integration.ts'],
					fileParallelism: false,
				},
			},
		],
	},
})
