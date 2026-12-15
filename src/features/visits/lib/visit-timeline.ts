import type { VisitListItem } from '@/features/visits/types/visit-types'

function isUpcoming({ visitedAt }: Pick<VisitListItem, 'visitedAt'>, now: Date) {
	return visitedAt.getTime() >= now.getTime()
}

function bySoonestFirst(first: VisitListItem, second: VisitListItem) {
	return first.visitedAt.getTime() - second.visitedAt.getTime()
}

/** Planned visits, soonest first, and past visits, newest first (as the server sends them). */
export function splitVisits(visits: VisitListItem[], now: Date) {
	return {
		upcoming: visits.filter((visit) => isUpcoming(visit, now)).toSorted(bySoonestFirst),
		past: visits.filter((visit) => !isUpcoming(visit, now)),
	}
}

/** `yyyy-mm-ddThh:mm` in local time, the format of `<input type="datetime-local">`. */
export function toDateTimeInputValue(date: Date) {
	const offsetInMs = date.getTimezoneOffset() * 60 * 1000
	return new Date(date.getTime() - offsetInMs).toISOString().slice(0, 16)
}
