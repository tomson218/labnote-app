import { countOutOfRange } from '@/features/exams/lib/flags'
import type { ExaminationListItem } from '@/features/exams/types/exam-types'

export function countAllOutOfRange(examinations: ExaminationListItem[]) {
	return examinations.reduce((sum, { results }) => sum + countOutOfRange(results), 0)
}

export function countExamTypes(examinations: ExaminationListItem[]) {
	return new Set(examinations.map(({ examType }) => examType.id)).size
}
