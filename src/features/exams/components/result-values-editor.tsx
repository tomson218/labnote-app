import type { ResultValue } from '@prisma/client'
import { Table, TableBody, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import { DraftRow } from '@/features/exams/components/draft-row'
import type { NumericField, ResultDraft } from '@/features/exams/lib/drafts'
import { useTranslation } from '@/features/language/hooks/use-translation'

type ResultValuesEditorProps = {
	drafts: ResultDraft[]
	onChange: (key: ResultValue['key'], field: NumericField, typedValue: string) => void
}

/** Editable grid of values. Reference ranges come prefilled but can be copied from the report. */
export function ResultValuesEditor({ drafts, onChange }: ResultValuesEditorProps) {
	const { text } = useTranslation()
	return (
		<Table>
			<TableHeader>
				<TableRow>
					<TableHead>{text.examination.parameter}</TableHead>
					<TableHead className="w-32">{text.examination.value}</TableHead>
					<TableHead>{text.examination.unit}</TableHead>
					<TableHead className="w-28">{text.form.refLow}</TableHead>
					<TableHead className="w-28">{text.form.refHigh}</TableHead>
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
