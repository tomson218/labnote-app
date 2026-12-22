import type { Examination } from '@prisma/client'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { examinationKeys } from '@/features/exams/api/queries/examination-keys'
import { explanationKeys } from '@/features/explanation/api/queries/explanation-keys'
import { removeExamination } from '@/features/exams/server/examination-functions'

export function useDeleteExamination() {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: (id: Examination['id']) => removeExamination({ data: id }),
		onSuccess: (_result, id) => {
			queryClient.removeQueries({ queryKey: explanationKeys.examination(id) })
			return queryClient.invalidateQueries({ queryKey: examinationKeys.all })
		},
	})
}
