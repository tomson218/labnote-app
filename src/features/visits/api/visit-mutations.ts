import type { DoctorVisit } from '@prisma/client'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { visitKeys } from '@/features/visits/api/visit-queries'
import { changeVisit, removeVisit, saveVisit } from '@/features/visits/server/visit-functions'
import type { VisitPayload, VisitUpdate } from '@/features/visits/types/visit-types'

function useInvalidateVisits() {
	const queryClient = useQueryClient()
	return () => queryClient.invalidateQueries({ queryKey: visitKeys.all })
}

export function useSaveVisit() {
	const invalidateVisits = useInvalidateVisits()
	return useMutation({
		mutationFn: (payload: VisitPayload) => saveVisit({ data: payload }),
		onSuccess: invalidateVisits,
	})
}

export function useChangeVisit() {
	const invalidateVisits = useInvalidateVisits()
	return useMutation({
		mutationFn: (update: VisitUpdate) => changeVisit({ data: update }),
		onSuccess: invalidateVisits,
	})
}

export function useDeleteVisit() {
	const invalidateVisits = useInvalidateVisits()
	return useMutation({
		mutationFn: (id: DoctorVisit['id']) => removeVisit({ data: id }),
		onSuccess: invalidateVisits,
	})
}
