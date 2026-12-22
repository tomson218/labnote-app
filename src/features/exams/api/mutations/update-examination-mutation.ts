import { useMutation, useQueryClient } from '@tanstack/react-query'
import { examinationKeys } from '@/features/exams/api/queries/examination-keys'
import { explanationKeys } from '@/features/explanation/api/queries/explanation-keys'
import { editExamination } from '@/features/exams/server/examination-functions'
import type { ExaminationUpdate } from '@/features/exams/types/exam-types'

export function useUpdateExamination() {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: (update: ExaminationUpdate) => editExamination({ data: update }),
		onSuccess: (_result, { id }) => {
			// A saved AI explanation describes the old values: drop it rather than show it next to the new ones.
			queryClient.removeQueries({ queryKey: explanationKeys.examination(id) })
			return queryClient.invalidateQueries({ queryKey: examinationKeys.all })
		},
	})
}
