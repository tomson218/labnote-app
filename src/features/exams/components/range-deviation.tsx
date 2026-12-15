import { flagFor, percentBeyondRange } from '@/features/exams/lib/flags'
import type { RangeInput } from '@/features/exams/types/exam-types'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { formatNumber } from '@/shared/lib/format'

type RangeDeviationProps = { result: RangeInput }

/** "20% above the norm" next to a value out of range; a dash for values in range. */
export function RangeDeviation({ result }: RangeDeviationProps) {
	const { text, language } = useTranslation()
	const percent = percentBeyondRange(result)
	if (percent === null) return <span className="text-muted-foreground">—</span>

	const flag = flagFor(result)
	const shownPercent = formatNumber(Math.round(percent * 10) / 10, language)
	const description = flag === 'high' ? text.deviation.above(shownPercent) : text.deviation.below(shownPercent)
	return (
		<data value={percent} className="range-deviation" data-flag={flag}>
			{description}
		</data>
	)
}
