import { flagFor } from '@/features/exams/lib/flags'
import { hasRange, meterBounds } from '@/features/exams/lib/range'
import type { RangeInput } from '@/features/exams/types/exam-types'

type RangeMeterProps = { result: RangeInput }

/**
 * Native HTML `<meter>`: where the value sits against its norm, coloured by its flag (see `.range-meter` in
 * app.css). Hidden from screen readers: the flag word and the deviation next to it say the same thing.
 */
export function RangeMeter({ result }: RangeMeterProps) {
	const showMeter = hasRange(result)
	return (
		showMeter && (
			<meter
				className="range-meter"
				data-flag={flagFor(result)}
				aria-hidden
				value={result.value}
				{...meterBounds(result)}
			/>
		)
	)
}
