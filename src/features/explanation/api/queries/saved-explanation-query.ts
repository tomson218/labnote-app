import type { Examination } from '@prisma/client'
import { useQuery } from '@tanstack/react-query'
import { explanationKeys } from '@/features/explanation/api/queries/explanation-keys'
import type { explainExamination } from '@/features/explanation/server/explanation-functions'
import type { Language } from '@/features/language/types/language-types'

/** The answer plus when it came, so the panel can say how old it is. */
export type SavedExplanation = Awaited<ReturnType<typeof explainExamination>> & { explainedAt: Date }

/**
 * The explanation already paid for in this session, so leaving the page and coming back shows it again
 * without a new request. Never fetches: `useExplainExamination` fills it after each answer, and editing or
 * deleting the examination drops it (it would explain the old values).
 */
export function useSavedExplanation(examinationId: Examination['id'], language: Language) {
	return useQuery<SavedExplanation | null>({
		queryKey: explanationKeys.saved(examinationId, language),
		queryFn: () => null,
		enabled: false,
		staleTime: Number.POSITIVE_INFINITY,
		gcTime: Number.POSITIVE_INFINITY,
	})
}
