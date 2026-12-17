// Seeds the exam catalogue. Run with `pnpm db:seed`.
import { PrismaClient } from '@prisma/client'
import { seedCatalog } from '@/features/exams/lib/seed-catalog'

const prisma = new PrismaClient()

try {
	const count = await seedCatalog(prisma)
	console.log(`Seeded ${count} exam types.`)
} finally {
	await prisma.$disconnect()
}
