import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import { useCatalogNames } from '@/features/exams/hooks/use-catalog-names'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { ComparisonChange } from '@/features/report/components/comparison-change'
import { ComparisonValue } from '@/features/report/components/comparison-value'
import type { Comparison } from '@/features/report/lib/comparison'
import { formatDate } from '@/shared/lib/format'

type ReportComparisonProps = { comparison: Comparison }

/** One kind of examination over time: parameters in rows, dates in columns, oldest on the left. */
export function ReportComparison({ comparison }: ReportComparisonProps) {
	const { text, language } = useTranslation()
	const { examTypeName, parameterName } = useCatalogNames()
	const { examType, dates, rows } = comparison

	return (
		<section className="report-section" data-testid={`comparison-${examType.code}`}>
			<header>
				<p className="eyebrow">{text.report.compareTitle}</p>
				<h3 className="text-2xl">{examTypeName(examType)}</h3>
			</header>
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>{text.examination.parameter}</TableHead>
						{dates.map((date) => (
							<TableHead key={date.toISOString()} className="num">
								<time dateTime={date.toISOString()}>{formatDate(date, language)}</time>
							</TableHead>
						))}
						<TableHead>{text.report.change}</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{rows.map((row) => (
						<TableRow key={row.key} data-testid={`comparison-row-${row.key}`}>
							<TableCell className="font-medium">
								{parameterName(row)} <small className="text-muted-foreground">{row.unit}</small>
							</TableCell>
							{row.values.map((result, index) => (
								<TableCell key={dates[index]?.toISOString()} className="num">
									<ComparisonValue result={result} />
								</TableCell>
							))}
							<TableCell>
								<ComparisonChange row={row} />
							</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
		</section>
	)
}
