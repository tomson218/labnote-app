import type { Examination } from '@prisma/client'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { examinationKeys } from '@/features/exams/api/examination-queries'
import { removeExamination, addExamination } from '@/features/exams/server/examination-functions'
import type { ExaminationPayload } from '@/features/exams/types/exam-types'

export function useCreateExamination() {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: (payload: ExaminationPayload) => addExamination({ data: payload }),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: examinationKeys.all }),
	})
}

export function useDeleteExamination() {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: (id: Examination['id']) => removeExamination({ data: id }),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: examinationKeys.all }),
	})
}
