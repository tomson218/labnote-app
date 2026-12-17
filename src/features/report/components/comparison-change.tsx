import { ChangeArrow } from '@/features/report/components/change-arrow'
import type { ComparisonRow } from '@/features/report/lib/comparison'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { formatNumber } from '@/shared/lib/format'

type ComparisonChangeProps = { row: Pick<ComparisonRow, 'change' | 'changePercent' | 'unit'> }

function signed(text: string, value: number) {
	if (value > 0) return `+${text}`
	return text
}

/** "+12 mg/dl (+13%)" with an arrow, from the first to the last measured value. */
export function ComparisonChange({ row }: ComparisonChangeProps) {
	const { language } = useTranslation()
	const { change, changePercent, unit } = row
	if (change === null) return <span className="text-muted-foreground">—</span>

	const changeText = signed(formatNumber(Math.round(change * 100) / 100, language), change)
	const percentText =
		changePercent === null ? '' : ` (${signed(formatNumber(Math.round(changePercent), language), changePercent)}%)`
	return (
		<data value={change} className="inline-flex items-center gap-1 whitespace-nowrap">
			<ChangeArrow change={change} />
			{changeText} {unit}
			{percentText}
		</data>
	)
}
