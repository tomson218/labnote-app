import { FlagBadge } from '@/features/exams/components/flag-badge'
import { RangeDeviation } from '@/features/exams/components/range-deviation'
import { flagFor, isOutsideRange } from '@/features/exams/lib/flags'
import type { RangeInput } from '@/features/exams/types/exam-types'

type ResultStatusProps = { result: RangeInput }

/** The flag word, and for a value out of range how far beyond the norm it lies: "High · 12% above the norm". */
export function ResultStatus({ result }: ResultStatusProps) {
	const flag = flagFor(result)
	const isOutside = isOutsideRange(flag)
	return (
		<span className="result-status">
			<FlagBadge flag={flag} />
			{isOutside && <RangeDeviation result={result} />}
		</span>
	)
}
