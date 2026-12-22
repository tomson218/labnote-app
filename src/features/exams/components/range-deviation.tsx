import { deviationDescription } from '@/features/exams/lib/deviation'
import { flagFor, percentBeyondRange } from '@/features/exams/lib/flags'
import type { RangeInput } from '@/features/exams/types/exam-types'
import { useTranslation } from '@/features/language/hooks/use-translation'

type RangeDeviationProps = { result: RangeInput }

/** "20% above the norm" next to a value out of range; a dash for values in range. */
export function RangeDeviation({ result }: RangeDeviationProps) {
	const { text, language } = useTranslation()
	const description = deviationDescription(result, text, language)
	if (description === null) return <span className="text-muted-foreground">—</span>

	return (
		<data value={percentBeyondRange(result) ?? undefined} className="range-deviation" data-flag={flagFor(result)}>
			{description}
		</data>
	)
}
