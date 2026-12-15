import type { FieldArrayWithId } from 'react-hook-form'
import { Table, TableBody, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import { DraftRow } from '@/features/exams/components/draft-row'
import type { ExaminationFormValues } from '@/features/exams/schemas/examination-form-schema'
import { useTranslation } from '@/features/language/hooks/use-translation'

type ResultValuesEditorProps = { drafts: FieldArrayWithId<ExaminationFormValues, 'drafts'>[] }

/** Editable grid of values. Reference ranges come prefilled but can be copied from the report. */
export function ResultValuesEditor({ drafts }: ResultValuesEditorProps) {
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
				{drafts.map((draft, index) => (
					<DraftRow key={draft.id} index={index} draft={draft} />
				))}
			</TableBody>
		</Table>
	)
}
