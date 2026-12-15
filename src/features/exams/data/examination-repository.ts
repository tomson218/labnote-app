// Database access for examinations. Server only — components go through server functions.
import { db } from '@/lib/db'
import type { ExaminationInput } from '@/features/exams/types/exam-types'

const examTypeSummary = { id: true, code: true, name: true, category: true } as const

type ExaminationFilter = { examTypeId?: string }

export function listExaminations({ examTypeId }: ExaminationFilter = {}) {
	return db.examination.findMany({
		where: { examTypeId },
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

export function getExamination(id: string) {
	return db.examination.findUnique({
		where: { id },
		include: { examType: { select: examTypeSummary } },
	})
}

export function createExamination(input: ExaminationInput) {
	return db.examination.create({ data: input, select: { id: true } })
}

export function deleteExamination(id: string) {
	return db.examination.delete({ where: { id }, select: { id: true } })
}
