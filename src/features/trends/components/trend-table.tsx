import type { ResultValue } from '@prisma/client'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import { FlagBadge } from '@/features/exams/components/flag-badge'
import { useTranslation } from '@/features/language/hooks/use-translation'
import type { ParameterTrend, TrendPoint } from '@/features/trends/types/trend-types'
import { formatDate, formatNumber } from '@/shared/lib/format'

type TrendTableProps = { trend: ParameterTrend }

type TrendTableRowProps = { point: TrendPoint; unit: ResultValue['unit']; isProjection: boolean }

function TrendTableRow({ point, unit, isProjection }: TrendTableRowProps) {
	const { text, language } = useTranslation()
	const { takenAt, value, flag } = point
	return (
		<TableRow>
			<TableCell>
				<time dateTime={takenAt.toISOString()}>{formatDate(takenAt, language)}</time>
				{isProjection && <small className="ml-2 text-muted-foreground">{text.trends.projected}</small>}
			</TableCell>
			<TableCell className="num">
				<data value={value}>{formatNumber(value, language)}</data> {unit}
			</TableCell>
			<TableCell>
				<FlagBadge flag={flag} />
			</TableCell>
		</TableRow>
	)
}

/** The same numbers as the chart, readable without a mouse or colour vision. */
export function TrendTable({ trend }: TrendTableProps) {
	const { text } = useTranslation()
	const { points, projection, unit } = trend
	const newestFirst = points.toReversed()

	return (
		<details>
			<summary className="table-toggle">{text.trends.showTable}</summary>
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>{text.trends.date}</TableHead>
						<TableHead className="num">{text.examination.value}</TableHead>
						<TableHead>{text.examination.status}</TableHead>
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
