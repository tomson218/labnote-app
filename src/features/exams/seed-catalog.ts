// Kept free of `@/` aliases so `node --experimental-strip-types prisma/seed.ts` can import it.
import type { PrismaClient } from '@prisma/client'
import { examCatalog } from './catalog.ts'

/** Idempotent: inserts new catalogue entries and refreshes existing ones by `code`. */
export async function seedCatalog(client: PrismaClient) {
  for (const { code, ...rest } of examCatalog) {
    await client.examType.upsert({ where: { code }, create: { code, ...rest }, update: rest })
  }
  return examCatalog.length
}
