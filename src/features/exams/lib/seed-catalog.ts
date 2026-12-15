import type { PrismaClient } from '@prisma/client'
import { examCatalog } from '@/features/exams/lib/catalog'
import type { ExamTypeSeed } from '@/features/exams/types/exam-types'

function upsertExamType(client: PrismaClient, { code, ...rest }: ExamTypeSeed) {
	return client.examType.upsert({ where: { code }, create: { code, ...rest }, update: rest })
}

/** Safe to run many times: adds new catalogue entries and refreshes existing ones by `code`. */
export async function seedCatalog(client: PrismaClient) {
	await Promise.all(examCatalog.map((examType) => upsertExamType(client, examType)))
	return examCatalog.length
}
