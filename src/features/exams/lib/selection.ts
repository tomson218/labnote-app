import type { Examination } from '@prisma/client'

/** A new list of ids with `id` added or removed, for checkbox groups. */
export function toggleId(ids: Examination['id'][], id: Examination['id'], isChecked: boolean) {
	if (isChecked) return [...ids, id]
	return ids.filter((selectedId) => selectedId !== id)
}
