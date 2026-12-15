import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import { FlagBadge } from '@/features/exams/components/flag-badge'
import { useI18n } from '@/features/i18n/hooks/use-i18n'
import type { ParameterTrend, TrendPoint } from '@/features/trends/types/trend-types'
import { formatDate, formatNumber } from '@/shared/lib/format'

type TrendTableProps = { trend: ParameterTrend }

type TrendTableRowProps = { point: TrendPoint; unit: string; isProjection: boolean }

function TrendTableRow({ point, unit, isProjection }: TrendTableRowProps) {
	const { t, locale } = useI18n()
	const { takenAt, value, flag } = point
	return (
		<TableRow>
			<TableCell>
				<time dateTime={takenAt.toISOString()}>{formatDate(takenAt, locale)}</time>
				{isProjection && <small className="ml-2 text-muted-foreground">{t.trends.projected}</small>}
			</TableCell>
			<TableCell className="num">
				<data value={value}>{formatNumber(value, locale)}</data> {unit}
			</TableCell>
			<TableCell>
				<FlagBadge flag={flag} />
			</TableCell>
		</TableRow>
	)
}

/** The same numbers as the chart, readable without a mouse or colour vision. */
export function TrendTable({ trend }: TrendTableProps) {
	const { t } = useI18n()
	const { points, projection, unit } = trend
	const newestFirst = points.toReversed()

	return (
		<details>
			<summary className="table-toggle">{t.trends.showTable}</summary>
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>{t.trends.date}</TableHead>
						<TableHead className="num">{t.examination.value}</TableHead>
						<TableHead>{t.examination.status}</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{projection && <TrendTableRow point={projection} unit={unit} isProjection />}
					{newestFirst.map((point) => (
						<TrendTableRow
							key={point.takenAt.toISOString()}
							point={point}
							unit={unit}
							isProjection={false}
						/>
					))}
				</TableBody>
			</Table>
		</details>
	)
}
