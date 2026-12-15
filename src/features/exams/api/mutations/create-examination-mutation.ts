import { useMutation, useQueryClient } from '@tanstack/react-query'
import { examinationKeys } from '@/features/exams/api/queries/examination-keys'
import { addExamination } from '@/features/exams/server/examination-functions'
import type { ExaminationPayload } from '@/features/exams/types/exam-types'

export function useCreateExamination() {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: (payload: ExaminationPayload) => addExamination({ data: payload }),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: examinationKeys.all }),
	})
}
