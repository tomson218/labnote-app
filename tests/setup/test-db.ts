import { execFileSync } from 'node:child_process'

const PRISMA_CLI = 'node_modules/prisma/build/index.js'

// Local docker test database: no password and bound to 127.0.0.1, so this is not a secret.
const LOCAL_TEST_DATABASE_URL = 'mongodb://localhost:27018/labnote_test?replicaSet=rs0&directConnection=true'

/** Second MongoDB (docker compose service `mongo-test`, port 27018). Never the dev database. */
export function testDatabaseUrl(database: string) {
	// `||`, not `??`: an unset CI secret arrives as an empty string.
	const base = process.env.DATABASE_URL_TEST || LOCAL_TEST_DATABASE_URL
	const url = new URL(base)
	url.pathname = `/${database}`
	return url.toString()
}

export function assertTestDatabase(url: string) {
	if (!new URL(url).pathname.includes('test') && !new URL(url).pathname.includes('e2e')) {
		throw new Error(`Refusing to wipe a non-test database: ${url}`)
	}
}

/** Creates collections + indexes (Mongo has no migrations; `db push` syncs the schema). */
export function pushSchema(url: string) {
	assertTestDatabase(url)
	// Calls the Prisma CLI through Node directly, so it works inside Vitest and Playwright workers too.
	execFileSync(process.execPath, [PRISMA_CLI, 'db', 'push', '--skip-generate', '--accept-data-loss'], {
		stdio: 'inherit',
		env: { ...process.env, DATABASE_URL: url },
	})
}
