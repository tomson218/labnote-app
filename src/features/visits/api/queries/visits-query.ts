import { queryOptions } from '@tanstack/react-query'
import { visitKeys } from '@/features/visits/api/queries/visit-keys'
import { fetchVisits } from '@/features/visits/server/visit-functions'

export function visitsQueryOptions() {
	return queryOptions({ queryKey: visitKeys.list(), queryFn: () => fetchVisits() })
}
