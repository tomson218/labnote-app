import { useMutation, useQueryClient } from '@tanstack/react-query'
import { explanationKeys } from '@/features/explanation/api/queries/explanation-keys'
import type { SavedExplanation } from '@/features/explanation/api/queries/saved-explanation-query'
import type { ExplanationRequestValues } from '@/features/explanation/schemas/explanation-schema'
import { explainExamination } from '@/features/explanation/server/explanation-functions'

/** A mutation, not a query: every click is a new (paid) request. The answer is kept for the session. */
export function useExplainExamination() {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: (request: ExplanationRequestValues) => explainExamination({ data: request }),
		onSuccess: (explanation, { examinationId, language }) => {
			queryClient.setQueryData<SavedExplanation>(explanationKeys.saved(examinationId, language), {
				...explanation,
				explainedAt: new Date(),
			})
		},
	})
}
