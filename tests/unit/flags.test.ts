import { describe, expect, it } from 'vitest'
import { countOutOfRange, flagFor, isOutOfRange, percentBeyondRange } from '@/features/exams/lib/flags'
import { formatRange, hasRange, meterBounds } from '@/features/exams/lib/range'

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

describe('formatRange', () => {
	it('formats every kind of range', () => {
		expect(formatRange({ refLow: 3.5, refHigh: 5 })).toBe('3.5 – 5')
		expect(formatRange({ refLow: null, refHigh: 5 })).toBe('≤ 5')
		expect(formatRange({ refLow: 30, refHigh: null })).toBe('≥ 30')
		expect(formatRange({ refLow: null, refHigh: null })).toBe('—')
	})
})

describe('hasRange', () => {
	it('is false only when both limits are missing', () => {
		expect(hasRange({ refLow: null, refHigh: null })).toBe(false)
		expect(hasRange({ refLow: 1, refHigh: null })).toBe(true)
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
