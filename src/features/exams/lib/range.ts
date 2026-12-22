import type { RangeInput, ReferenceRange } from '@/features/exams/types/exam-types'
import type { Language } from '@/features/language/types/language-types'
import { formatNumber } from '@/shared/lib/format'

/** "3.5 – 5" ("3,5 – 5" in Polish), "≤ 5.2", "≥ 30" or "—" */
export function formatRange({ refLow, refHigh }: ReferenceRange, language: Language) {
	if (refLow !== null && refHigh !== null)
		return `${formatNumber(refLow, language)} – ${formatNumber(refHigh, language)}`
	if (refHigh !== null) return `≤ ${formatNumber(refHigh, language)}`
	if (refLow !== null) return `≥ ${formatNumber(refLow, language)}`
	return '—'
}

export function hasRange({ refLow, refHigh }: ReferenceRange) {
	return refLow !== null || refHigh !== null
}

/**
 * Bounds for an HTML `<meter>`. The reference range sits in the middle,
 * so values outside of it are still visible. Call only when `hasRange` is true.
 */
export function meterBounds({ value, refLow, refHigh }: RangeInput) {
	const low = refLow ?? 0
	const high = refHigh ?? Math.max(low * 2, value)
	const span = high - low || Math.abs(high) || 1
	return {
		min: Math.min(Math.max(low - span, 0), value),
		max: Math.max(high + span, value),
		low,
		high,
		optimum: (low + high) / 2,
	}
}

function percentOf(value: number, min: number, max: number) {
	const share = ((value - min) / (max - min || 1)) * 100
	return Math.min(Math.max(share, 0), 100)
}

/**
 * Where to draw the norm band and the value tick on a scale from 0 to 100 (percent of its width). A one-sided
 * norm runs to the edge of the scale. Call only when `hasRange` is true.
 */
export function scalePositions(result: RangeInput) {
	const { min, max } = meterBounds(result)
	return {
		bandStart: result.refLow === null ? 0 : percentOf(result.refLow, min, max),
		bandEnd: result.refHigh === null ? 100 : percentOf(result.refHigh, min, max),
		value: percentOf(result.value, min, max),
	}
}
