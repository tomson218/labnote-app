import type { ResultValue } from '@prisma/client'
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { formatNumber } from '@/shared/lib/format'

type PreviousValueProps = { value: ResultValue['value']; previous: ResultValue['value'] }

const directionIcons: Record<string, typeof Minus> = { '1': ArrowUpRight, '-1': ArrowDownRight, '0': Minus }

/** "↗ Before: 10.1": the same parameter in the previous examination of this type. The date is said once, above. */
export function PreviousValue({ value, previous }: PreviousValueProps) {
	const { text, language } = useTranslation()
	const Icon = directionIcons[String(Math.sign(value - previous))] ?? Minus
	return (
		<small className="result-previous">
			<Icon aria-hidden className="size-3.5" />
			{text.examination.previous(formatNumber(previous, language))}
		</small>
	)
}
