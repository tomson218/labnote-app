import { Input } from '@/components/ui/input'
import { TableCell, TableRow } from '@/components/ui/table'
import type { NumericField, ResultDraft } from '@/features/exams/lib/drafts'

type DraftRowProps = {
	draft: ResultDraft
	onChange: (key: string, field: NumericField, text: string) => void
}

const numberInputProps = { inputMode: 'decimal', autoComplete: 'off', className: 'num h-8' } as const

export function DraftRow({ draft, onChange }: DraftRowProps) {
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
					placeholder="—"
					onChange={({ target }) => onChange(key, 'value', target.value)}
				/>
			</TableCell>
			<TableCell className="text-muted-foreground">{unit}</TableCell>
			<TableCell>
				<Input
					{...numberInputProps}
					aria-label={`${name} reference low`}
					value={refLow}
					onChange={({ target }) => onChange(key, 'refLow', target.value)}
				/>
			</TableCell>
			<TableCell>
				<Input
					{...numberInputProps}
					aria-label={`${name} reference high`}
					value={refHigh}
					onChange={({ target }) => onChange(key, 'refHigh', target.value)}
				/>
			</TableCell>
		</TableRow>
	)
}
