import type { RangeInput, ResultFlag } from '@/features/exams/types/exam-types'

function hasNoRange({ refLow, refHigh }: RangeInput) {
	return refLow === null && refHigh === null
}

function isBelowRange({ value, refLow }: RangeInput) {
	return refLow !== null && value < refLow
}

function isAboveRange({ value, refHigh }: RangeInput) {
	return refHigh !== null && value > refHigh
}

export function flagFor(result: RangeInput): ResultFlag {
	if (hasNoRange(result)) return 'unknown'
	if (isBelowRange(result)) return 'low'
	if (isAboveRange(result)) return 'high'
	return 'normal'
}

export function isOutsideRange(flag: ResultFlag) {
	return flag === 'low' || flag === 'high'
}

export function isOutOfRange(result: RangeInput) {
	return isOutsideRange(flagFor(result))
}

export function countOutOfRange(results: RangeInput[]) {
	return results.filter(isOutOfRange).length
}

/** Values out of range first, each group in its original (catalogue) order. */
export function outOfRangeFirst<Result extends RangeInput>(results: Result[]) {
	return [...results.filter(isOutOfRange), ...results.filter((result) => !isOutOfRange(result))]
}

/**
 * How far a value lies outside its reference range, in % of the limit it crossed:
 * 120 with a norm of ≤ 100 is 20% above, 45 with a norm of ≥ 50 is 10% below.
 * Null when the value is in range, has no range, or the crossed limit is 0.
 */
export function percentBeyondRange(result: RangeInput) {
	const flag = flagFor(result)
	const { value, refLow, refHigh } = result
	if (flag === 'high' && refHigh) return ((value - refHigh) / Math.abs(refHigh)) * 100
	if (flag === 'low' && refLow) return ((refLow - value) / Math.abs(refLow)) * 100
	return null
}
