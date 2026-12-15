import type { ResultValue } from '@prisma/client'
import type { TooltipContentProps } from 'recharts'
import { useTranslation } from '@/features/language/hooks/use-translation'
import type { TrendChartRow } from '@/features/trends/types/trend-types'
import { formatDate, formatNumber } from '@/shared/lib/format'

type TrendTooltipProps = Pick<TooltipContentProps, 'active' | 'payload'> & Pick<ResultValue, 'unit'>

function rowValue({ value, projected }: TrendChartRow) {
	return value ?? projected ?? 0
}

/** Value first (strong), then the date and what the value means. */
export function TrendTooltip({ active, payload, unit }: TrendTooltipProps) {
	const { text, language } = useTranslation()
	const row: TrendChartRow | undefined = payload[0]?.payload
	if (!active || !row) return null

	const date = new Date(row.time)
	const status = row.isProjection ? text.trends.projected : text.flags[row.flag]
	return (
		<section className="chart-tooltip">
			<strong className="num text-base">
				{formatNumber(rowValue(row), language)} {unit}
			</strong>
			<time dateTime={date.toISOString()} className="text-muted-foreground">
				{formatDate(date, language)}
			</time>
			<span className="text-muted-foreground">{status}</span>
		</section>
	)
}
