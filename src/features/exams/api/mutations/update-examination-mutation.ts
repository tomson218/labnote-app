import { useMutation, useQueryClient } from '@tanstack/react-query'
import { examinationKeys } from '@/features/exams/api/queries/examination-keys'
import { editExamination } from '@/features/exams/server/examination-functions'
import type { ExaminationUpdate } from '@/features/exams/types/exam-types'

export function useUpdateExamination() {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: (update: ExaminationUpdate) => editExamination({ data: update }),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: examinationKeys.all }),
	})
}
