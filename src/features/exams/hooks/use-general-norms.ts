import type { ExamType, ResultValue } from '@prisma/client'
import { useQuery } from '@tanstack/react-query'
import { examTypesQueryOptions } from '@/features/exams/api/queries/exam-types-query'
import { generalNormKeys } from '@/features/exams/lib/general-norms'

/**
 * Which of these results still use the catalogue's general norm (see `generalNormKeys`). Doesn't suspend: the
 * pages that show it load the catalogue first, and without it nothing is tagged rather than nothing shown.
 */
export function useGeneralNorms(examTypeId: ExamType['id'], results: ResultValue[]) {
	const { data: examTypes = [] } = useQuery(examTypesQueryOptions())
	const parameters = examTypes.find(({ id }) => id === examTypeId)?.parameters ?? []
	return generalNormKeys(results, parameters)
}
