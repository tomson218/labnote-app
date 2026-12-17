import { useMutation, useQueryClient } from '@tanstack/react-query'
import { visitKeys } from '@/features/visits/api/queries/visit-keys'
import { addVisit } from '@/features/visits/server/visit-functions'
import type { VisitPayload } from '@/features/visits/types/visit-types'

export function useCreateVisit() {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: (payload: VisitPayload) => addVisit({ data: payload }),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: visitKeys.all }),
	})
}
