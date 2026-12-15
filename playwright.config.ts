import { existsSync } from 'node:fs'
import { defineConfig, devices } from '@playwright/test'
import { testDatabaseUrl } from '@tests/setup/test-db'

// Locally the secrets come from .env; in CI they come from GitHub Actions secrets.
if (existsSync('.env')) process.loadEnvFile('.env')

const BASE_URL = 'http://localhost:3100'
const STORAGE_STATE = 'tests/e2e/.auth/user.json'

export default defineConfig({
	testDir: 'tests/e2e',
	fullyParallel: false,
	forbidOnly: Boolean(process.env.CI),
	retries: process.env.CI ? 1 : 0,
	reporter: process.env.CI ? 'github' : 'list',
	globalSetup: './tests/setup/e2e-global.ts',
	use: {
		baseURL: BASE_URL,
		trace: 'on-first-retry',
	},
	projects: [
		// Registers one user through the UI and stores its cookies for the other tests.
		{ name: 'setup', testMatch: /auth\.setup\.ts/ },
		{
			name: 'chromium',
			testIgnore: /auth\.(setup|spec)\.ts/,
			dependencies: ['setup'],
			use: { ...devices['Desktop Chrome'], storageState: STORAGE_STATE },
		},
		// Sign-in / sign-out flows start without stored cookies.
		{ name: 'anonymous', testMatch: /auth\.spec\.ts/, use: { ...devices['Desktop Chrome'] } },
	],
	webServer: {
		command: 'node .output/server/index.mjs',
		url: BASE_URL,
		reuseExistingServer: !process.env.CI,
		timeout: 60_000,
		env: {
			DATABASE_URL: testDatabaseUrl('labnote_e2e'),
			PORT: '3100',
			BETTER_AUTH_URL: BASE_URL,
			BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET ?? '',
			// E2E never calls the paid Claude API: the AI panel stays hidden.
			ANTHROPIC_API_KEY: '',
		},
	},
})
