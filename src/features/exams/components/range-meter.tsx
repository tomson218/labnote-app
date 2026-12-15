import { hasRange, meterBounds } from '@/features/exams/lib/range'
import type { RangeInput } from '@/features/exams/types/exam-types'

type RangeMeterProps = { result: RangeInput }

/** Native HTML `<meter>`: green inside the reference range, red outside. */
export function RangeMeter({ result }: RangeMeterProps) {
	const showMeter = hasRange(result)
	return showMeter && <meter className="range-meter" value={result.value} {...meterBounds(result)} />
}
