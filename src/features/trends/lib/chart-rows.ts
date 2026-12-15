import type { ParameterTrend, TrendChartRow, TrendPoint } from '@/features/trends/types/trend-types'

function measuredRow({ takenAt, value, flag }: TrendPoint): TrendChartRow {
	return { time: takenAt.getTime(), value, projected: null, flag, isProjection: false }
}

function projectionRow({ takenAt, value, flag }: TrendPoint): TrendChartRow {
	return { time: takenAt.getTime(), value: null, projected: value, flag, isProjection: true }
}

/**
 * Rows for Recharts. The last measured row also gets `projected`, so the dashed
 * projection line starts exactly at the last real value.
 */
export function buildChartRows({ points, projection }: Pick<ParameterTrend, 'points' | 'projection'>) {
	const lastIndex = points.length - 1
	const rows = points.map((point, index) => {
		const row = measuredRow(point)
		const startsProjection = projection !== null && index === lastIndex
		return startsProjection ? { ...row, projected: point.value } : row
	})
	return projection ? [...rows, projectionRow(projection)] : rows
}

const TICK_COUNT = 4

/** A round step (1, 2, 5, 10, 20, 50…) close to `rough`, so axis ticks are easy to read. */
export function niceStep(rough: number) {
	const magnitude = 10 ** Math.floor(Math.log10(rough))
	const normalized = rough / magnitude
	const niceNormalized = [1, 2, 5, 10].find((step) => step >= normalized) ?? 10
	return niceNormalized * magnitude
}

function trendValues({ points, projection, refLow, refHigh }: ParameterTrend) {
	const values = points.map(({ value }) => value)
	const extras = [projection?.value ?? null, refLow, refHigh]
	return [...values, ...extras].filter((value) => value !== null)
}

/**
 * Y axis on round numbers: bounds that show the whole reference range and every value,
 * one round step of air above and below, and a tick on every step.
 */
export function chartScale(trend: ParameterTrend) {
	const values = trendValues(trend)
	const min = Math.min(...values)
	const max = Math.max(...values)
	const step = niceStep((max - min || Math.abs(max) || 1) / TICK_COUNT)
	const bottom = Math.max(0, Math.floor(min / step) * step - step)
	const top = Math.ceil(max / step) * step + step
	const tickCount = Math.round((top - bottom) / step) + 1
	const ticks = Array.from({ length: tickCount }, (_, index) => bottom + index * step)
	return { domain: [bottom, top] as [number, number], ticks }
}
