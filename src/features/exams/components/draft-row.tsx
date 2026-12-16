import type { ChangeEvent } from 'react'
import { useFormContext } from 'react-hook-form'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { TableCell, TableRow } from '@/shared/ui/table'
import type { ResultDraft } from '@/features/exams/lib/drafts'
import type { ExaminationFormValues } from '@/features/exams/schemas/examination-form-schema'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { keepDecimalText } from '@/shared/lib/format'
import { useCatalogNames } from '@/features/exams/hooks/use-catalog-names'

type DraftRowProps = {
	/** Position in the form's `drafts` field array. */
	index: number
	draft: Pick<ResultDraft, 'key' | 'name' | 'unit'>
}

type NumberField = 'value' | 'refLow' | 'refHigh'

const numberInputProps = { inputMode: 'decimal', autoComplete: 'off', className: 'num h-8' } as const

export function DraftRow({ index, draft }: DraftRowProps) {
	const { text } = useTranslation()
	const {
		register,
		setValue,
		formState: { isSubmitted },
	} = useFormContext<ExaminationFormValues>()
	const { parameterName } = useCatalogNames()
	const { key, unit } = draft
	const name = parameterName(draft)
	const valueId = `value-${key}`

	/** Registers a number field that throws away anything typed or pasted that is not part of a number. */
	function registerNumber(field: NumberField) {
		const name = `drafts.${index}.${field}` as const
		function handleNumberChange({ target }: ChangeEvent<HTMLInputElement>) {
			setValue(name, keepDecimalText(target.value), { shouldDirty: true, shouldValidate: isSubmitted })
		}
		return { ...register(name), onChange: handleNumberChange }
	}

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
					{...registerNumber('value')}
				/>
			</TableCell>
			<TableCell className="text-muted-foreground">{unit}</TableCell>
			<TableCell>
				<Input {...numberInputProps} aria-label={text.form.refLowOf(name)} {...registerNumber('refLow')} />
			</TableCell>
			<TableCell>
				<Input {...numberInputProps} aria-label={text.form.refHighOf(name)} {...registerNumber('refHigh')} />
			</TableCell>
		</TableRow>
	)
}
