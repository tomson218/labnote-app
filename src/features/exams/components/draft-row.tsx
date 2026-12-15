import type { ResultValue } from '@prisma/client'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { TableCell, TableRow } from '@/shared/ui/table'
import type { NumericField, ResultDraft } from '@/features/exams/lib/drafts'
import { useTranslation } from '@/features/language/hooks/use-translation'

type DraftRowProps = {
	draft: ResultDraft
	onChange: (key: ResultValue['key'], field: NumericField, typedValue: string) => void
}

const numberInputProps = { inputMode: 'decimal', autoComplete: 'off', className: 'num h-8' } as const

export function DraftRow({ draft, onChange }: DraftRowProps) {
	const { text } = useTranslation()
	const { key, name, unit, value, refLow, refHigh } = draft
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
					value={value}
					placeholder={text.common.noValue}
					onChange={({ target }) => onChange(key, 'value', target.value)}
				/>
			</TableCell>
			<TableCell className="text-muted-foreground">{unit}</TableCell>
			<TableCell>
				<Input
					{...numberInputProps}
					aria-label={text.form.refLowOf(name)}
					value={refLow}
					onChange={({ target }) => onChange(key, 'refLow', target.value)}
				/>
			</TableCell>
			<TableCell>
				<Input
					{...numberInputProps}
					aria-label={text.form.refHighOf(name)}
					value={refHigh}
					onChange={({ target }) => onChange(key, 'refHigh', target.value)}
				/>
			</TableCell>
		</TableRow>
	)
}
