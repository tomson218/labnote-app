import type { Examination } from '@prisma/client'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { examinationKeys } from '@/features/exams/api/queries/examination-keys'
import { removeExamination } from '@/features/exams/server/examination-functions'

export function useDeleteExamination() {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: (id: Examination['id']) => removeExamination({ data: id }),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: examinationKeys.all }),
	})
}
