import type { CSSProperties } from 'react'
import { flagFor } from '@/features/exams/lib/flags'
import { hasRange, scalePositions } from '@/features/exams/lib/range'
import type { RangeInput } from '@/features/exams/types/exam-types'

type RangeMeterProps = { result: RangeInput }

/**
 * A small scale: the norm drawn as a band, the value as a tick coloured by its flag, so "a bit" and "a lot"
 * outside the norm look different. Hidden from screen readers: the flag word and the deviation say the same.
 */
export function RangeMeter({ result }: RangeMeterProps) {
	if (!hasRange(result)) return null
	const { bandStart, bandEnd, value } = scalePositions(result)
	const position = { '--band-start': `${bandStart}%`, '--band-end': `${bandEnd}%`, '--value': `${value}%` }
	return (
		<span className="range-scale" data-flag={flagFor(result)} style={position as CSSProperties} aria-hidden>
			<span className="range-band" />
			<span className="range-tick" />
		</span>
	)
}
