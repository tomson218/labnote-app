// Database access for examinations. Server only. Every query is limited to one user's data.
import { db } from '@/shared/lib/db'
import type { ExaminationInput } from '@/features/exams/types/exam-types'

const examTypeSummary = { id: true, code: true, name: true, category: true } as const

type ExaminationFilter = { examTypeId?: string }

export function listExaminations(userId: string, { examTypeId }: ExaminationFilter = {}) {
	return db.examination.findMany({
		where: { userId, examTypeId },
		select: {
			id: true,
			takenAt: true,
			lab: true,
			source: true,
			results: true,
			examType: { select: examTypeSummary },
		},
		orderBy: { takenAt: 'desc' },
	})
}

export function getExamination(userId: string, id: string) {
	return db.examination.findFirst({
		where: { id, userId },
		include: { examType: { select: examTypeSummary } },
	})
}

export function createExamination(input: ExaminationInput) {
	return db.examination.create({ data: input, select: { id: true } })
}

/** Returns how many examinations were deleted (0 when the id belongs to someone else). */
export async function deleteExamination(userId: string, id: string) {
	const { count } = await db.examination.deleteMany({ where: { id, userId } })
	return count
}
