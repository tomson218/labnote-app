import { useMutation, useQueryClient } from '@tanstack/react-query'
import { visitKeys } from '@/features/visits/api/queries/visit-keys'
import { editVisit } from '@/features/visits/server/visit-functions'
import type { VisitUpdate } from '@/features/visits/types/visit-types'

export function useUpdateVisit() {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: (update: VisitUpdate) => editVisit({ data: update }),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: visitKeys.all }),
	})
}
