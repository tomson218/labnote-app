import { Table, TableBody, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { DraftRow } from '@/features/exams/components/draft-row'
import type { NumericField, ResultDraft } from '@/features/exams/lib/drafts'

type ResultValuesEditorProps = {
	drafts: ResultDraft[]
	onChange: (key: string, field: NumericField, text: string) => void
}

/** Editable grid of values. Reference ranges come prefilled but can be copied from the report. */
export function ResultValuesEditor({ drafts, onChange }: ResultValuesEditorProps) {
	return (
		<Table>
			<TableHeader>
				<TableRow>
					<TableHead>Parameter</TableHead>
					<TableHead className="w-32">Value</TableHead>
					<TableHead>Unit</TableHead>
					<TableHead className="w-28">Ref. low</TableHead>
					<TableHead className="w-28">Ref. high</TableHead>
				</TableRow>
			</TableHeader>
			<TableBody>
				{drafts.map((draft) => (
					<DraftRow key={draft.key} draft={draft} onChange={onChange} />
				))}
			</TableBody>
		</Table>
	)
}
