import type { Examination } from '@prisma/client'
import type { ExaminationFilter } from '@/features/exams/types/exam-types'

/** Every examination query starts with `examinationKeys.all`, so one invalidation refreshes them all. */
export const examinationKeys = {
	all: ['examinations'] as const,
	list: (filter: ExaminationFilter) => ['examinations', 'list', filter] as const,
	detail: (id: Examination['id']) => ['examinations', 'detail', id] as const,
}
