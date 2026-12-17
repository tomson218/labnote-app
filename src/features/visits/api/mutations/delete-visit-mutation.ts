import type { DoctorVisit } from '@prisma/client'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { visitKeys } from '@/features/visits/api/queries/visit-keys'
import { removeVisit } from '@/features/visits/server/visit-functions'

export function useDeleteVisit() {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: (id: DoctorVisit['id']) => removeVisit({ data: id }),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: visitKeys.all }),
	})
}
