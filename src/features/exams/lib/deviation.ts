import { flagFor, percentBeyondRange } from '@/features/exams/lib/flags'
import type { RangeInput } from '@/features/exams/types/exam-types'
import type { Language, Translations } from '@/features/language/types/language-types'
import { formatNumber } from '@/shared/lib/format'

/** "20% above the norm" for a value out of range; null when it is in range or has no range. */
export function deviationDescription(result: RangeInput, text: Translations, language: Language) {
	const percent = percentBeyondRange(result)
	if (percent === null) return null
	const shownPercent = formatNumber(Math.round(percent * 10) / 10, language)
	if (flagFor(result) === 'high') return text.deviation.above(shownPercent)
	return text.deviation.below(shownPercent)
}
