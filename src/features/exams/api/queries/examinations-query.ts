import { queryOptions } from '@tanstack/react-query'
import { examinationKeys, type ExaminationFilter } from '@/features/exams/api/queries/examination-keys'
import { fetchExaminations } from '@/features/exams/server/examination-functions'

export function examinationsQueryOptions(filter: ExaminationFilter = {}) {
	return queryOptions({
		queryKey: examinationKeys.list(filter),
		queryFn: () => fetchExaminations({ data: filter }),
	})
}
