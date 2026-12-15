import type { DoctorVisit } from '@prisma/client'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { visitKeys } from '@/features/visits/api/visit-queries'
import { editVisit, removeVisit, addVisit } from '@/features/visits/server/visit-functions'
import type { VisitPayload, VisitUpdate } from '@/features/visits/types/visit-types'

function useInvalidateVisits() {
	const queryClient = useQueryClient()
	return () => queryClient.invalidateQueries({ queryKey: visitKeys.all })
}

export function useCreateVisit() {
	const invalidateVisits = useInvalidateVisits()
	return useMutation({
		mutationFn: (payload: VisitPayload) => addVisit({ data: payload }),
		onSuccess: invalidateVisits,
	})
}

export function useUpdateVisit() {
	const invalidateVisits = useInvalidateVisits()
	return useMutation({
		mutationFn: (update: VisitUpdate) => editVisit({ data: update }),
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
