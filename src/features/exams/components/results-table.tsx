import type { ResultValue } from '@prisma/client'
import { Table, TableBody, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ResultRow } from '@/features/exams/components/result-row'

type ResultsTableProps = { results: ResultValue[] }

export function ResultsTable({ results }: ResultsTableProps) {
	return (
		<Table>
			<TableHeader>
				<TableRow>
					<TableHead>Parameter</TableHead>
					<TableHead className="num">Value</TableHead>
					<TableHead>Unit</TableHead>
					<TableHead className="num">Reference</TableHead>
					<TableHead>
						<span className="sr-only">Range</span>
					</TableHead>
					<TableHead>Status</TableHead>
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
