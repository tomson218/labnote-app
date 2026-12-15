import { flagFor } from '@/features/exams/lib/flags'
import type { ReferenceRange } from '@/features/exams/types/exam-types'
import { linearFit } from '@/features/trends/lib/linear-fit'
import type { TrendPoint } from '@/features/trends/types/trend-types'

/** Fewer points make a line that says nothing. */
export const MIN_POINTS_FOR_PROJECTION = 3

const DAY_IN_MS = 24 * 60 * 60 * 1000

type ProjectionInput = ReferenceRange & { points: TrendPoint[] }

function daysSince(start: Date, date: Date) {
	return (date.getTime() - start.getTime()) / DAY_IN_MS
}

function roundToHundredths(value: number) {
	return Math.round(value * 100) / 100
}

/** The usual gap between examinations, in days. */
export function averageGapInDays(points: TrendPoint[]) {
	const [first] = points
	const last = points.at(-1)
	if (!first || !last || points.length < 2) return 0
	return daysSince(first.takenAt, last.takenAt) / (points.length - 1)
}

/**
 * Where the next value probably lands if nothing changes: a straight line through the history,
 * extended by the usual gap between examinations. Lab values cannot go below zero.
 * Points must be sorted from oldest to newest.
 */
export function projectNextPoint({ points, refLow, refHigh }: ProjectionInput): TrendPoint | null {
	const [first] = points
	const last = points.at(-1)
	if (!first || !last || points.length < MIN_POINTS_FOR_PROJECTION) return null

	const { slope, intercept } = linearFit(
		points.map(({ takenAt, value }) => ({ x: daysSince(first.takenAt, takenAt), y: value })),
	)
	const nextDay = daysSince(first.takenAt, last.takenAt) + averageGapInDays(points)
	const value = Math.max(0, roundToHundredths(slope * nextDay + intercept))

	return {
		takenAt: new Date(first.takenAt.getTime() + nextDay * DAY_IN_MS),
		value,
		flag: flagFor({ value, refLow, refHigh }),
	}
}
