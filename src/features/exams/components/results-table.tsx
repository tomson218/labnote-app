import type { ResultValue } from '@prisma/client'
import { Table, TableBody, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import { ResultRow } from '@/features/exams/components/result-row'
import { useTranslation } from '@/features/language/hooks/use-translation'

type ResultsTableProps = { results: ResultValue[] }

export function ResultsTable({ results }: ResultsTableProps) {
	const { text } = useTranslation()
	return (
		<Table>
			<TableHeader>
				<TableRow>
					<TableHead>{text.examination.parameter}</TableHead>
					<TableHead className="num">{text.examination.value}</TableHead>
					<TableHead>{text.examination.unit}</TableHead>
					<TableHead className="num">{text.examination.reference}</TableHead>
					<TableHead>
						<span className="sr-only">{text.examination.range}</span>
					</TableHead>
					<TableHead>{text.examination.status}</TableHead>
					<TableHead>{text.deviation.column}</TableHead>
				</TableRow>
			</TableHeader>
			<TableBody>
				{results.map((result) => (
					<ResultRow key={result.key} result={result} />
				))}
			</TableBody>
		</Table>
	)
}
