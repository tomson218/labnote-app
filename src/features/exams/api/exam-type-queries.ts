import { queryOptions } from '@tanstack/react-query'
import { fetchExamTypes } from '@/features/exams/server/exam-type-functions'

const FIVE_MINUTES = 5 * 60_000

/** The catalogue changes only when it is re-seeded, so it can stay cached for a while. */
export function examTypesQueryOptions() {
	return queryOptions({
		queryKey: ['exam-types'],
		queryFn: () => fetchExamTypes(),
		staleTime: FIVE_MINUTES,
	})
}
