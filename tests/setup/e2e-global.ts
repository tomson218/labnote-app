import { PrismaClient } from '@prisma/client'
import { seedCatalog } from '../../src/features/exams/seed-catalog'
import { pushSchema, testDatabaseUrl } from './test-db'

/** Fresh e2e database: schema pushed, data wiped, catalogue seeded. */
export default async function setup() {
  const url = testDatabaseUrl('labnote_e2e')
  pushSchema(url)
  const prisma = new PrismaClient({ datasourceUrl: url })
  try {
    await prisma.examination.deleteMany()
    await seedCatalog(prisma)
  } finally {
    await prisma.$disconnect()
  }
}
