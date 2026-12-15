import type { DoctorVisit } from '@prisma/client'
import { queryOptions } from '@tanstack/react-query'
import { visitKeys } from '@/features/visits/api/queries/visit-keys'
import { fetchVisit } from '@/features/visits/server/visit-functions'

export function visitQueryOptions(id: DoctorVisit['id']) {
	return queryOptions({ queryKey: visitKeys.detail(id), queryFn: () => fetchVisit({ data: id }) })
}
