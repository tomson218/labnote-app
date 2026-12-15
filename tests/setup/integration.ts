// Runs in the test worker before any test file imports `@/lib/db`.
import { afterAll, beforeEach } from 'vitest'
import { assertTestDatabase, testDatabaseUrl } from '@tests/setup/test-db'

const url = testDatabaseUrl('labnote_test')
assertTestDatabase(url)
process.env.DATABASE_URL = url

const { db } = await import('@/lib/db')

beforeEach(async () => {
	await db.examination.deleteMany()
	await db.examType.deleteMany()
})

afterAll(async () => {
	await db.$disconnect()
})
