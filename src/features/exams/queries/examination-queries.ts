import { queryOptions } from '@tanstack/react-query'
import { fetchExamination, fetchExaminations } from '@/features/exams/server/examination-functions'

type ExaminationFilter = { examTypeId?: string }

export const examinationKeys = {
	all: ['examinations'] as const,
	list: (filter: ExaminationFilter) => ['examinations', 'list', filter] as const,
	detail: (id: string) => ['examinations', 'detail', id] as const,
}

export function examinationsQueryOptions(filter: ExaminationFilter = {}) {
	return queryOptions({
		queryKey: examinationKeys.list(filter),
		queryFn: () => fetchExaminations({ data: filter }),
	})
}

export function examinationQueryOptions(id: string) {
	return queryOptions({
		queryKey: examinationKeys.detail(id),
		queryFn: () => fetchExamination({ data: id }),
	})
}
