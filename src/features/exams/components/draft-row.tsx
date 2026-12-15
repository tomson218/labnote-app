import { Input } from '@/components/ui/input'
import { TableCell, TableRow } from '@/components/ui/table'
import type { NumericField, ResultDraft } from '@/features/exams/lib/drafts'
import { useI18n } from '@/features/i18n/hooks/use-i18n'

type DraftRowProps = {
	draft: ResultDraft
	onChange: (key: string, field: NumericField, text: string) => void
}

const numberInputProps = { inputMode: 'decimal', autoComplete: 'off', className: 'num h-8' } as const

export function DraftRow({ draft, onChange }: DraftRowProps) {
	const { t } = useI18n()
	const { key, name, unit, value, refLow, refHigh } = draft
	const valueId = `value-${key}`

	return (
		<TableRow>
			<TableCell className="font-medium">
				<label htmlFor={valueId}>{name}</label>
			</TableCell>
			<TableCell>
				<Input
					{...numberInputProps}
					id={valueId}
					value={value}
					placeholder={t.common.noValue}
					onChange={({ target }) => onChange(key, 'value', target.value)}
				/>
			</TableCell>
			<TableCell className="text-muted-foreground">{unit}</TableCell>
			<TableCell>
				<Input
					{...numberInputProps}
					aria-label={t.form.refLowOf(name)}
					value={refLow}
					onChange={({ target }) => onChange(key, 'refLow', target.value)}
				/>
			</TableCell>
			<TableCell>
				<Input
					{...numberInputProps}
					aria-label={t.form.refHighOf(name)}
					value={refHigh}
					onChange={({ target }) => onChange(key, 'refHigh', target.value)}
				/>
			</TableCell>
		</TableRow>
	)
}
