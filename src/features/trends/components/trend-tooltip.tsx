import type { TooltipContentProps } from 'recharts'
import { useI18n } from '@/features/i18n/hooks/use-i18n'
import type { TrendChartRow } from '@/features/trends/types/trend-types'
import { formatDate, formatNumber } from '@/shared/lib/format'

type TrendTooltipProps = Pick<TooltipContentProps, 'active' | 'payload'> & { unit: string }

function rowValue({ value, projected }: TrendChartRow) {
	return value ?? projected ?? 0
}

/** Value first (strong), then the date and what the value means. */
export function TrendTooltip({ active, payload, unit }: TrendTooltipProps) {
	const { t, locale } = useI18n()
	const row: TrendChartRow | undefined = payload[0]?.payload
	if (!active || !row) return null

	const date = new Date(row.time)
	const status = row.isProjection ? t.trends.projected : t.flags[row.flag]
	return (
		<section className="chart-tooltip">
			<strong className="num text-base">
				{formatNumber(rowValue(row), locale)} {unit}
			</strong>
			<time dateTime={date.toISOString()} className="text-muted-foreground">
				{formatDate(date, locale)}
			</time>
			<span className="text-muted-foreground">{status}</span>
		</section>
	)
}
