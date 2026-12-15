import type { ExamSource, ResultValue } from '@prisma/client'
import { useNavigate } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { draftsWithResults, resultsFromDrafts, type ResultDraft } from '@/features/exams/drafts'
import { examinationInputSchema } from '@/features/exams/schema'
import { saveExamination } from '@/features/exams/server'
import type { ExamTypeWithParameters } from '@/features/exams/types'
import { toDateInputValue } from '@/lib/format'
import { ExamTypeSelect } from './exam-type-select'
import { ResultValuesEditor } from './result-values-editor'

type ExaminationFormProps = {
  examTypes: ExamTypeWithParameters[]
  source: ExamSource
  defaultExamTypeId?: string
  /** Values already known, e.g. parsed from an imported file. */
  knownResults?: ResultValue[]
}

const parametersOf = (examTypes: ExamTypeWithParameters[], id: string) =>
  examTypes.find((examType) => examType.id === id)?.parameters ?? []

const textField = (form: FormData, name: string) => String(form.get(name) ?? '')

export function ExaminationForm({
  examTypes,
  source,
  defaultExamTypeId = '',
  knownResults = [],
}: ExaminationFormProps) {
  const navigate = useNavigate()
  const [examTypeId, setExamTypeId] = useState(defaultExamTypeId)
  const [drafts, setDrafts] = useState<ResultDraft[]>(() =>
    draftsWithResults(parametersOf(examTypes, defaultExamTypeId), knownResults),
  )
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const today = toDateInputValue(new Date())
  const hasExamType = examTypeId !== ''

  function selectExamType(id: string) {
    setExamTypeId(id)
    setDrafts(draftsWithResults(parametersOf(examTypes, id), knownResults))
  }

  function updateDraft(key: string, field: 'value' | 'refLow' | 'refHigh', value: string) {
    setDrafts((current) =>
      current.map((draft) => (draft.key === key ? { ...draft, [field]: value } : draft)),
    )
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!hasExamType) {
      setError('Choose an examination first.')
      return
    }
    const form = new FormData(event.currentTarget)
    const parsed = examinationInputSchema.safeParse({
      examTypeId,
      takenAt: new Date(textField(form, 'takenAt')),
      lab: textField(form, 'lab'),
      notes: textField(form, 'notes'),
      source,
      results: resultsFromDrafts(drafts),
    })
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Please check the form.')
      return
    }

    setError(null)
    setPending(true)
    try {
      const { id } = await saveExamination({ data: parsed.data })
      await navigate({ to: '/results/$id', params: { id } })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save the examination.')
      setPending(false)
    }
  }

  return (
    <form className="flex flex-col gap-8 surface-pad" onSubmit={handleSubmit} noValidate>
      <fieldset className="form-grid">
        <legend className="sr-only">Examination</legend>
        <div className="field">
          <Label htmlFor="examTypeId">Examination</Label>
          <ExamTypeSelect
            id="examTypeId"
            examTypes={examTypes}
            value={examTypeId}
            onChange={selectExamType}
            placeholder="Choose an examination…"
          />
        </div>
        <div className="field">
          <Label htmlFor="takenAt">Date taken</Label>
          <Input
            id="takenAt"
            name="takenAt"
            type="date"
            max={today}
            defaultValue={today}
            required
          />
        </div>
        <div className="field">
          <Label htmlFor="lab">Laboratory</Label>
          <Input id="lab" name="lab" placeholder="e.g. Diagnostyka, Kraków" maxLength={120} />
        </div>
        <div className="field">
          <Label htmlFor="notes">Notes</Label>
          <Textarea
            id="notes"
            name="notes"
            rows={1}
            maxLength={2000}
            placeholder="Fasting, medication…"
          />
        </div>
      </fieldset>

      {hasExamType && (
        <fieldset className="flex flex-col gap-3">
          <legend className="section-title mb-2">Results</legend>
          <ResultValuesEditor drafts={drafts} onChange={updateDraft} />
          <p className="field-hint">Leave a value empty to skip that parameter.</p>
        </fieldset>
      )}

      {error && (
        <p role="alert" className="field-error">
          {error}
        </p>
      )}

      <footer className="actions justify-end">
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? 'Saving…' : 'Save examination'}
        </Button>
      </footer>
    </form>
  )
}
