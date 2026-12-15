import type { ResultValue } from '@prisma/client'
import { Table, TableBody, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ResultRow } from '@/features/exams/components/result-row'
import { useI18n } from '@/features/i18n/hooks/use-i18n'

type ResultsTableProps = { results: ResultValue[] }

export function ResultsTable({ results }: ResultsTableProps) {
	const { t } = useI18n()
	return (
		<Table>
			<TableHeader>
				<TableRow>
					<TableHead>{t.examination.parameter}</TableHead>
					<TableHead className="num">{t.examination.value}</TableHead>
					<TableHead>{t.examination.unit}</TableHead>
					<TableHead className="num">{t.examination.reference}</TableHead>
					<TableHead>
						<span className="sr-only">{t.examination.range}</span>
					</TableHead>
					<TableHead>{t.examination.status}</TableHead>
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
