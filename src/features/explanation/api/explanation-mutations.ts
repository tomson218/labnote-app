import { useMutation } from '@tanstack/react-query'
import type { ExplanationRequestValues } from '@/features/explanation/schemas/explanation-schema'
import { explainExamination } from '@/features/explanation/server/explanation-functions'

/** A mutation, not a query: every click is a new (paid) request and nothing is cached. */
export function useExplainExamination() {
	return useMutation({
		mutationFn: (request: ExplanationRequestValues) => explainExamination({ data: request }),
	})
}
