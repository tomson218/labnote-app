import type { RangeInput, ResultFlag } from '@/features/exams/types/exam-types'

export function flagFor({ value, refLow, refHigh }: RangeInput): ResultFlag {
	if (refLow === null && refHigh === null) return 'unknown'
	if (refLow !== null && value < refLow) return 'low'
	if (refHigh !== null && value > refHigh) return 'high'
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
