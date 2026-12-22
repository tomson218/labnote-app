import type { Examination, ExamType, ResultValue } from '@prisma/client'
import { Table, TableBody, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import { ResultRow } from '@/features/exams/components/result-row'
import { outOfRangeFirst } from '@/features/exams/lib/flags'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { formatDate } from '@/shared/lib/format'

type ResultsTableProps = {
	results: ResultValue[]
	/** When given, each parameter name links to its trend for this exam type (not on the printable report). */
	examTypeId?: ExamType['id']
	/** Id of the heading that names the table. */
	labelledBy?: string
	/** The previous examination of this type, shown as "Before" under each value. */
	previous?: Pick<Examination, 'takenAt' | 'results'>
	/** Keys whose norm is the catalogue's general one, tagged "general" in the Norm column. */
	generalNorms?: Set<ResultValue['key']>
	/** The plain-language line under each name; off on the report for the doctor. */
	showDescriptions?: boolean
}

/**
 * Values out of range first. Below `sm` each row becomes stacked lines (see `.results-table` in app.css); the
 * explicit roles keep the table a table for screen readers once CSS turns it into a grid.
 */
export function ResultsTable({
	results,
	examTypeId,
	labelledBy,
	previous,
	generalNorms = new Set(),
	showDescriptions = true,
}: ResultsTableProps) {
	const { text, language } = useTranslation()
	const previousResults = new Map((previous?.results ?? []).map((result) => [result.key, result]))
	const previousDate = previous ? formatDate(previous.takenAt, language) : ''
	return (
		<Table className="results-table" role="table" aria-labelledby={labelledBy}>
			<TableHeader role="rowgroup">
				<TableRow role="row" className="hover:bg-transparent">
					<TableHead role="columnheader">{text.examination.parameter}</TableHead>
					<TableHead role="columnheader" className="text-right">
						{text.examination.value}
					</TableHead>
					<TableHead role="columnheader">{text.examination.status}</TableHead>
					<TableHead role="columnheader" className="text-right">
						{text.examination.reference}
					</TableHead>
				</TableRow>
			</TableHeader>
			<TableBody role="rowgroup">
				{outOfRangeFirst(results).map((result) => (
					<ResultRow
						key={result.key}
						result={result}
						examTypeId={examTypeId}
						previous={previousResults.get(result.key)}
						previousDate={previousDate}
						isGeneralNorm={generalNorms.has(result.key)}
						showDescription={showDescriptions}
					/>
				))}
			</TableBody>
		</Table>
	)
}
