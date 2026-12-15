import type { Examination } from '@prisma/client'
import { queryOptions } from '@tanstack/react-query'
import { fetchExamination, fetchExaminations } from '@/features/exams/server/examination-functions'

type ExaminationFilter = Partial<Pick<Examination, 'examTypeId'>>

export const examinationKeys = {
	all: ['examinations'] as const,
	list: (filter: ExaminationFilter) => ['examinations', 'list', filter] as const,
	detail: (id: Examination['id']) => ['examinations', 'detail', id] as const,
}

export function examinationsQueryOptions(filter: ExaminationFilter = {}) {
	return queryOptions({
		queryKey: examinationKeys.list(filter),
		queryFn: () => fetchExaminations({ data: filter }),
	})
}

export function examinationQueryOptions(id: Examination['id']) {
	return queryOptions({
		queryKey: examinationKeys.detail(id),
		queryFn: () => fetchExamination({ data: id }),
	})
}
