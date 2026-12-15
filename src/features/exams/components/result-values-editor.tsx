import { Table, TableBody, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { DraftRow } from '@/features/exams/components/draft-row'
import type { NumericField, ResultDraft } from '@/features/exams/lib/drafts'
import { useI18n } from '@/features/i18n/hooks/use-i18n'

type ResultValuesEditorProps = {
	drafts: ResultDraft[]
	onChange: (key: string, field: NumericField, text: string) => void
}

/** Editable grid of values. Reference ranges come prefilled but can be copied from the report. */
export function ResultValuesEditor({ drafts, onChange }: ResultValuesEditorProps) {
	const { t } = useI18n()
	return (
		<Table>
			<TableHeader>
				<TableRow>
					<TableHead>{t.examination.parameter}</TableHead>
					<TableHead className="w-32">{t.examination.value}</TableHead>
					<TableHead>{t.examination.unit}</TableHead>
					<TableHead className="w-28">{t.form.refLow}</TableHead>
					<TableHead className="w-28">{t.form.refHigh}</TableHead>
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
