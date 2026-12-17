// Database access for examinations. Server only. Every query is limited to one user's data.
import type { Examination, User } from '@prisma/client'
import { db } from '@/shared/lib/db'
import type { ExaminationFilter, ExaminationInput, ExaminationPayload } from '@/features/exams/types/exam-types'

const examTypeSummary = { id: true, code: true, name: true, category: true } as const

export function listExaminations(userId: User['id'], { examTypeId }: ExaminationFilter = {}) {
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

export function getExamination(userId: User['id'], id: Examination['id']) {
	return db.examination.findFirst({
		where: { id, userId },
		include: { examType: { select: examTypeSummary } },
	})
}

export function createExamination(input: ExaminationInput) {
	return db.examination.create({ data: input, select: { id: true } })
}

/** Returns how many examinations were updated (0 when the id belongs to someone else). */
export async function updateExamination(userId: User['id'], id: Examination['id'], examination: ExaminationPayload) {
	const { count } = await db.examination.updateMany({ where: { id, userId }, data: examination })
	return count
}

/** Returns how many examinations were deleted (0 when the id belongs to someone else). */
export async function deleteExamination(userId: User['id'], id: Examination['id']) {
	const { count } = await db.examination.deleteMany({ where: { id, userId } })
	return count
}
