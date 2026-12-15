import { useFormContext } from 'react-hook-form'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { TableCell, TableRow } from '@/shared/ui/table'
import type { ResultDraft } from '@/features/exams/lib/drafts'
import type { ExaminationFormValues } from '@/features/exams/schemas/examination-form-schema'
import { useTranslation } from '@/features/language/hooks/use-translation'

type DraftRowProps = {
	/** Position in the form's `drafts` field array. */
	index: number
	draft: Pick<ResultDraft, 'key' | 'name' | 'unit'>
}

const numberInputProps = { inputMode: 'decimal', autoComplete: 'off', className: 'num h-8' } as const

export function DraftRow({ index, draft }: DraftRowProps) {
	const { text } = useTranslation()
	const { register } = useFormContext<ExaminationFormValues>()
	const { key, name, unit } = draft
	const valueId = `value-${key}`

	return (
		<TableRow>
			<TableCell className="font-medium">
				<Label htmlFor={valueId}>{name}</Label>
			</TableCell>
			<TableCell>
				<Input
					{...numberInputProps}
					id={valueId}
					placeholder={text.common.noValue}
					{...register(`drafts.${index}.value`)}
				/>
			</TableCell>
			<TableCell className="text-muted-foreground">{unit}</TableCell>
			<TableCell>
				<Input
					{...numberInputProps}
					aria-label={text.form.refLowOf(name)}
					{...register(`drafts.${index}.refLow`)}
				/>
			</TableCell>
			<TableCell>
				<Input
					{...numberInputProps}
					aria-label={text.form.refHighOf(name)}
					{...register(`drafts.${index}.refHigh`)}
				/>
			</TableCell>
		</TableRow>
	)
}
