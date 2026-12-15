import type { DoctorVisit } from '@prisma/client'
import { queryOptions } from '@tanstack/react-query'
import { fetchVisit, fetchVisits } from '@/features/visits/server/visit-functions'

export const visitKeys = {
	all: ['visits'] as const,
	list: () => ['visits', 'list'] as const,
	detail: (id: DoctorVisit['id']) => ['visits', 'detail', id] as const,
}

export function visitsQueryOptions() {
	return queryOptions({ queryKey: visitKeys.list(), queryFn: () => fetchVisits() })
}

export function visitQueryOptions(id: DoctorVisit['id']) {
	return queryOptions({ queryKey: visitKeys.detail(id), queryFn: () => fetchVisit({ data: id }) })
}
