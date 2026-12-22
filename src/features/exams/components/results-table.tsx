import type { ExamType, ResultValue } from '@prisma/client'
import { Table, TableBody, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import { ResultRow } from '@/features/exams/components/result-row'
import { outOfRangeFirst } from '@/features/exams/lib/flags'
import { useTranslation } from '@/features/language/hooks/use-translation'

type ResultsTableProps = {
	results: ResultValue[]
	/** When given, each parameter name links to its trend for this exam type (not on the printable report). */
	examTypeId?: ExamType['id']
	/** Id of the heading that names the table. */
	labelledBy?: string
	/** The previous examination's values, shown as "Before" under each value. */
	previous?: ResultValue[]
}

/** Values out of range first. Below `sm` each row becomes stacked lines (see `.results-table` in app.css). */
export function ResultsTable({ results, examTypeId, labelledBy, previous = [] }: ResultsTableProps) {
	const { text } = useTranslation()
	const previousValues = new Map(previous.map(({ key, value }) => [key, value]))
	return (
		<Table className="results-table" aria-labelledby={labelledBy}>
			<TableHeader>
				<TableRow className="hover:bg-transparent">
					<TableHead>{text.examination.parameter}</TableHead>
					<TableHead className="text-right">{text.examination.value}</TableHead>
					<TableHead>{text.examination.status}</TableHead>
					<TableHead className="text-right">{text.examination.reference}</TableHead>
				</TableRow>
			</TableHeader>
			<TableBody>
				{outOfRangeFirst(results).map((result) => (
					<ResultRow
						key={result.key}
						result={result}
						examTypeId={examTypeId}
						previous={previousValues.get(result.key)}
					/>
				))}
			</TableBody>
		</Table>
	)
}
