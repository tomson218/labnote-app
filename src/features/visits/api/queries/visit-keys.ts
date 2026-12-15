import type { DoctorVisit } from '@prisma/client'

/** Every visit query starts with `visitKeys.all`, so one invalidation refreshes them all. */
export const visitKeys = {
	all: ['visits'] as const,
	list: () => ['visits', 'list'] as const,
	detail: (id: DoctorVisit['id']) => ['visits', 'detail', id] as const,
}
