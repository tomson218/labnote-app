import type { Examination } from '@prisma/client'
import { queryOptions } from '@tanstack/react-query'
import { examinationKeys } from '@/features/exams/api/queries/examination-keys'
import { fetchExamination } from '@/features/exams/server/examination-functions'

export function examinationQueryOptions(id: Examination['id']) {
	return queryOptions({
		queryKey: examinationKeys.detail(id),
		queryFn: () => fetchExamination({ data: id }),
	})
}
