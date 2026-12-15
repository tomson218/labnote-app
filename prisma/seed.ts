// Seeds the exam catalogue. Run with `npm run db:seed` (Node strips the TS types natively).
import { PrismaClient } from '@prisma/client'
import { seedCatalog } from '../src/features/exams/seed-catalog.ts'

const prisma = new PrismaClient()

try {
  const count = await seedCatalog(prisma)
  console.log(`Seeded ${count} exam types.`)
} finally {
  await prisma.$disconnect()
}
