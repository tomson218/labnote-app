import { describe, expect, it } from 'vitest'
import { countOutOfRange, flagFor, isOutOfRange, outOfRangeFirst, percentBeyondRange } from '@/features/exams/lib/flags'
import { formatRange, hasRange, meterBounds, scalePositions } from '@/features/exams/lib/range'

describe('flagFor', () => {
	it.each([
		{ value: 11, refLow: 12, refHigh: 16, expected: 'low' },
		{ value: 12, refLow: 12, refHigh: 16, expected: 'normal' },
		{ value: 16, refLow: 12, refHigh: 16, expected: 'normal' },
		{ value: 16.1, refLow: 12, refHigh: 16, expected: 'high' },
		{ value: 6, refLow: null, refHigh: 5, expected: 'high' },
		{ value: 20, refLow: 30, refHigh: null, expected: 'low' },
		{ value: 20, refLow: null, refHigh: null, expected: 'unknown' },
	] as const)('$value in [$refLow, $refHigh] is $expected', ({ expected, ...result }) => {
		expect(flagFor(result)).toBe(expected)
	})
})

describe('isOutOfRange / countOutOfRange', () => {
	const results = [
		{ value: 1, refLow: 2, refHigh: 3 },
		{ value: 2.5, refLow: 2, refHigh: 3 },
		{ value: 9, refLow: null, refHigh: null },
		{ value: 4, refLow: 2, refHigh: 3 },
	]

	it('treats only low and high values as out of range', () => {
		expect(results.map(isOutOfRange)).toEqual([true, false, false, true])
	})

	it('counts out-of-range values', () => {
		expect(countOutOfRange(results)).toBe(2)
	})
})

describe('outOfRangeFirst', () => {
	it('moves values outside the range to the top and keeps the order otherwise', () => {
		const sorted = outOfRangeFirst([
			{ value: 5, refLow: 1, refHigh: 10 },
			{ value: 20, refLow: 1, refHigh: 10 },
			{ value: 6, refLow: 1, refHigh: 10 },
			{ value: 0, refLow: 1, refHigh: 10 },
		])
		expect(sorted.map(({ value }) => value)).toEqual([20, 0, 5, 6])
	})
})

describe('formatRange', () => {
	it('formats every kind of range', () => {
		expect(formatRange({ refLow: 3.5, refHigh: 5 }, 'en')).toBe('3.5 – 5')
		expect(formatRange({ refLow: null, refHigh: 5 }, 'en')).toBe('≤ 5')
		expect(formatRange({ refLow: 30, refHigh: null }, 'en')).toBe('≥ 30')
		expect(formatRange({ refLow: null, refHigh: null }, 'en')).toBe('—')
	})

	it('uses a decimal comma in Polish', () => {
		expect(formatRange({ refLow: 3.5, refHigh: 5 }, 'pl')).toBe('3,5 – 5')
	})
})

describe('hasRange', () => {
	it('is false only when both limits are missing', () => {
		expect(hasRange({ refLow: null, refHigh: null })).toBe(false)
		expect(hasRange({ refLow: 1, refHigh: null })).toBe(true)
	})
})

describe('scalePositions', () => {
	it('draws the norm as a band and a far-out value near the edge', () => {
		const normal = scalePositions({ value: 14, refLow: 12, refHigh: 16 })
		expect(normal.bandStart).toBeLessThan(normal.value)
		expect(normal.value).toBeLessThan(normal.bandEnd)
		expect(scalePositions({ value: 100, refLow: 12, refHigh: 16 }).value).toBe(100)
	})

	it('runs a one-sided norm to the edge of the scale', () => {
		expect(scalePositions({ value: 3, refLow: null, refHigh: 5 }).bandStart).toBe(0)
		expect(scalePositions({ value: 40, refLow: 30, refHigh: null }).bandEnd).toBe(100)
	})
})

describe('meterBounds', () => {
	it('keeps the value inside min/max even when far out of range', () => {
		const bounds = meterBounds({ value: 100, refLow: 12, refHigh: 16 })
		expect(bounds).toMatchObject({ low: 12, high: 16, optimum: 14 })
		expect(bounds.max).toBeGreaterThanOrEqual(100)
		expect(bounds.min).toBeGreaterThanOrEqual(0)
	})

	it('builds a range from a single upper limit', () => {
		expect(meterBounds({ value: 3, refLow: null, refHigh: 5 })).toMatchObject({ low: 0, high: 5 })
	})
})

describe('percentBeyondRange', () => {
	it.each([
		{ value: 120, refLow: null, refHigh: 100, expected: 20 },
		{ value: 45, refLow: 50, refHigh: null, expected: 10 },
		{ value: 11.2, refLow: 4, refHigh: 10, expected: 12 },
		{ value: 13, refLow: 12, refHigh: 16, expected: null },
		{ value: 5, refLow: null, refHigh: null, expected: null },
		{ value: 0.5, refLow: null, refHigh: 0, expected: null },
	])('$value with $refLow–$refHigh → $expected', ({ expected, ...result }) => {
		const percent = percentBeyondRange(result)
		if (expected === null) expect(percent).toBeNull()
		else expect(percent).toBeCloseTo(expected)
	})
})
