import type { ResultValue } from '@prisma/client'
import { useCatalogNames } from '@/features/exams/hooks/use-catalog-names'
import { useTranslation } from '@/features/language/hooks/use-translation'
import type { Language } from '@/features/language/types/language-types'
import { formatNumber } from '@/shared/lib/format'

type Measurement = Pick<ResultValue, 'value' | 'unit'>

type PreviousValueProps = { current: Measurement; previous: Measurement; date: string }

/** "+1.1", "−0.4" or "±0": the change in words, not an arrow (arrows already mean high and low). */
function signedChange(change: number, language: Language) {
	const rounded = Math.round(change * 1000) / 1000
	if (rounded === 0) return '±0'
	const sign = rounded > 0 ? '+' : '−'
	return `${sign}${formatNumber(Math.abs(rounded), language)}`
}

/**
 * "Before: 10.1 (+1.1)": the same parameter in the previous examination of this type. A value in another unit
 * (another lab) is shown with its unit and no change, since the numbers can't be compared.
 */
export function PreviousValue({ current, previous, date }: PreviousValueProps) {
	const { text, language } = useTranslation()
	const { unitName } = useCatalogNames()
	const value = formatNumber(previous.value, language)
	const label =
		previous.unit === current.unit
			? text.examination.previous(value, signedChange(current.value - previous.value, language))
			: text.examination.previousOtherUnit(value, unitName(previous.unit))
	return (
		<small className="result-previous">
			{label}
			<span className="sr-only">, {date}</span>
		</small>
	)
}
