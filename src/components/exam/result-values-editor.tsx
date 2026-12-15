import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { ResultDraft } from '@/features/exams/drafts'

type EditableField = 'value' | 'refLow' | 'refHigh'

type ResultValuesEditorProps = {
  drafts: ResultDraft[]
  onChange: (key: string, field: EditableField, value: string) => void
}

type DraftRowProps = Pick<ResultValuesEditorProps, 'onChange'> & { draft: ResultDraft }

function DraftRow({ draft, onChange }: DraftRowProps) {
  const inputProps = { inputMode: 'decimal', autoComplete: 'off', className: 'num h-8' } as const
  return (
    <TableRow>
      <TableCell className="font-medium">
        <label htmlFor={`value-${draft.key}`}>{draft.name}</label>
      </TableCell>
      <TableCell>
        <Input
          {...inputProps}
          id={`value-${draft.key}`}
          value={draft.value}
          placeholder="—"
          onChange={(event) => onChange(draft.key, 'value', event.target.value)}
        />
      </TableCell>
      <TableCell className="text-muted-foreground">{draft.unit}</TableCell>
      <TableCell>
        <Input
          {...inputProps}
          aria-label={`${draft.name} reference low`}
          value={draft.refLow}
          onChange={(event) => onChange(draft.key, 'refLow', event.target.value)}
        />
      </TableCell>
      <TableCell>
        <Input
          {...inputProps}
          aria-label={`${draft.name} reference high`}
          value={draft.refHigh}
          onChange={(event) => onChange(draft.key, 'refHigh', event.target.value)}
        />
      </TableCell>
    </TableRow>
  )
}

/** Editable grid of parameter values. Reference ranges are prefilled but can be taken from your report. */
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
