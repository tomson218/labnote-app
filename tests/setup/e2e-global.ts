import { PrismaClient } from '@prisma/client'
import { seedCatalog } from '@/features/exams/lib/seed-catalog'
import { pushSchema, testDatabaseUrl } from '@tests/setup/test-db'

async function wipeUserData(prisma: PrismaClient) {
	await prisma.doctorVisit.deleteMany()
	await prisma.examination.deleteMany()
	await prisma.session.deleteMany()
	await prisma.account.deleteMany()
	await prisma.user.deleteMany()
}

/** Fresh e2e database: schema pushed, users and their data wiped, catalogue seeded. */
export default async function setup() {
	const url = testDatabaseUrl('labnote_e2e')
	pushSchema(url)
	const prisma = new PrismaClient({ datasourceUrl: url })
	try {
		await wipeUserData(prisma)
		await seedCatalog(prisma)
	} finally {
		await prisma.$disconnect()
	}
}
