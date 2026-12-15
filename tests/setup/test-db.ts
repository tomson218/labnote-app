import { execFileSync } from 'node:child_process'

const PRISMA_CLI = 'node_modules/prisma/build/index.js'

/** Second MongoDB (docker compose service `mongo-test`, port 27018). Never the dev database. */
export function testDatabaseUrl(database: string) {
	const base =
		process.env.DATABASE_URL_TEST ?? 'mongodb://localhost:27018/labnote_test?replicaSet=rs0&directConnection=true'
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
