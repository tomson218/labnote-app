import type { ParameterDef, ResultValue } from '@prisma/client'
import { describe, expect, it } from 'vitest'
import { buildChartRows, chartScale, niceStep } from '@/features/trends/lib/chart-rows'
import { linearFit } from '@/features/trends/lib/linear-fit'
import { buildParameterTrends } from '@/features/trends/lib/parameter-trends'
import { averageGapInDays, projectNextPoint } from '@/features/trends/lib/projection'
import { outlookFor } from '@/features/trends/lib/trend-outlook'
import type { TrendPoint } from '@/features/trends/types/trend-types'

const glucose: ParameterDef = { key: 'GLU', name: 'Glukoza', unit: 'mg/dl', refLow: 70, refHigh: 99, aliases: [] }

function result(value: number, range: Partial<ResultValue> = {}): ResultValue {
	return { key: 'GLU', name: 'Glukoza', unit: 'mg/dl', value, refLow: 70, refHigh: 99, ...range }
}

function point(date: string, value: number): TrendPoint {
	return { takenAt: new Date(date), value, flag: 'normal' }
}

describe('linearFit', () => {
	it('finds the straight line through the points', () => {
		expect(
			linearFit([
				{ x: 0, y: 1 },
				{ x: 1, y: 3 },
				{ x: 2, y: 5 },
			]),
		).toEqual({ slope: 2, intercept: 1 })
	})

	it('is flat when every x is the same', () => {
		expect(
			linearFit([
				{ x: 4, y: 1 },
				{ x: 4, y: 3 },
			]),
		).toEqual({ slope: 0, intercept: 2 })
	})
})

describe('projectNextPoint', () => {
	const rising = [point('2026-01-01', 80), point('2026-01-31', 90), point('2026-03-02', 100)]

	it('needs at least three points', () => {
		expect(projectNextPoint({ points: rising.slice(0, 2), refLow: 70, refHigh: 99 })).toBeNull()
	})

	it('extends the line by the usual gap and flags the result', () => {
		const projection = projectNextPoint({ points: rising, refLow: 70, refHigh: 99 })
		expect(averageGapInDays(rising)).toBe(30)
		expect(projection?.value).toBe(110)
		expect(projection?.flag).toBe('high')
		expect(projection?.takenAt.toISOString().slice(0, 10)).toBe('2026-04-01')
	})

	it('never projects below zero', () => {
		const falling = [point('2026-01-01', 20), point('2026-02-01', 10), point('2026-03-01', 1)]
		expect(projectNextPoint({ points: falling, refLow: null, refHigh: null })?.value).toBe(0)
	})
})

describe('buildParameterTrends', () => {
	it('sorts the history oldest first and uses the newest reference range', () => {
		const [trend] = buildParameterTrends(
			[glucose],
			[
				{ takenAt: new Date('2026-03-01'), results: [result(110, { refHigh: 105 })] },
				{ takenAt: new Date('2026-01-01'), results: [result(85)] },
			],
		)
		expect(trend?.points.map(({ value }) => value)).toEqual([85, 110])
		expect(trend?.refHigh).toBe(105)
		expect(trend?.points.at(-1)?.flag).toBe('high')
	})

	it('skips parameters without any value', () => {
		expect(buildParameterTrends([glucose], [{ takenAt: new Date(), results: [] }])).toEqual([])
	})
})

describe('outlookFor', () => {
	const normal = point('2026-01-01', 90)

	it('reports a value that is already out of range', () => {
		expect(outlookFor({ points: [{ ...normal, flag: 'low' }], projection: null })).toBe('outOfRange')
	})

	it('warns when the projection leaves the range', () => {
		expect(outlookFor({ points: [normal], projection: { ...normal, flag: 'high' } })).toBe('leavingRange')
	})

	it('is stable otherwise', () => {
		expect(outlookFor({ points: [normal], projection: normal })).toBe('stable')
	})
})

describe('chart rows', () => {
	const points = [point('2026-01-01', 80), point('2026-02-01', 90)]
	const projection: TrendPoint = { takenAt: new Date('2026-03-01'), value: 100, flag: 'high' }

	it('starts the dashed projection at the last measured value', () => {
		const rows = buildChartRows({ points, projection })
		expect(rows.map(({ value, projected }) => [value, projected])).toEqual([
			[80, null],
			[90, 90],
			[null, 100],
		])
		expect(rows.at(-1)?.isProjection).toBe(true)
	})

	it('keeps the whole reference range visible', () => {
		const [min, max] = chartScale({ ...glucose, points, projection: null }).domain
		expect(min).toBeLessThan(70)
		expect(max).toBeGreaterThan(99)
	})
})

describe('axis ticks', () => {
	it('rounds the step to 1, 2 or 5 times a power of ten', () => {
		expect(niceStep(7)).toBe(10)
		expect(niceStep(1.3)).toBe(2)
		expect(niceStep(0.04)).toBeCloseTo(0.05)
	})

	it('puts the domain and ticks on round numbers', () => {
		const { domain, ticks } = chartScale({ ...glucose, points: [point('2026-01-01', 104.5)], projection: null })
		expect(domain).toEqual([60, 120])
		expect(ticks).toEqual([60, 70, 80, 90, 100, 110, 120])
	})
})
