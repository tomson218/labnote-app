import type { Examination } from '@prisma/client'

export type ExaminationFilter = Partial<Pick<Examination, 'examTypeId'>>

/** Every examination query starts with `examinationKeys.all`, so one invalidation refreshes them all. */
export const examinationKeys = {
	all: ['examinations'] as const,
	list: (filter: ExaminationFilter) => ['examinations', 'list', filter] as const,
	detail: (id: Examination['id']) => ['examinations', 'detail', id] as const,
}
