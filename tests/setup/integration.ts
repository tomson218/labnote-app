// Runs in the test worker before any test file imports `@/shared/lib/db`.
import { afterAll, beforeEach } from 'vitest'
import { assertTestDatabase, testDatabaseUrl } from '@tests/setup/test-db'

const url = testDatabaseUrl('labnote_test')
assertTestDatabase(url)
process.env.DATABASE_URL = url

const { db } = await import('@/shared/lib/db')

/** Every test starts from an empty database. Children are removed before their parents. */
beforeEach(async () => {
	await db.doctorVisit.deleteMany()
	await db.examination.deleteMany()
	await db.examType.deleteMany()
	await db.session.deleteMany()
	await db.account.deleteMany()
	await db.user.deleteMany()
})

afterAll(async () => {
	await db.$disconnect()
})
