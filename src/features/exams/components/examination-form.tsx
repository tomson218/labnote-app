import type { ExamSource, ResultValue } from '@prisma/client'
import { useNavigate } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ExamTypeSelect } from '@/features/exams/components/exam-type-select'
import { ResultValuesEditor } from '@/features/exams/components/result-values-editor'
import { draftsWithResults, updateDraft, type NumericField } from '@/features/exams/lib/drafts'
import { buildExaminationInput, parametersOf } from '@/features/exams/lib/examination-form'
import { examinationInputSchema } from '@/features/exams/schemas/examination-schema'
import { useSaveExamination } from '@/features/exams/queries/examination-mutations'
import type { ExaminationPayload, ExamTypeWithParameters } from '@/features/exams/types/exam-types'
import { toDateInputValue } from '@/lib/format'
import { firstIssueMessage } from '@/lib/validation'

type ExaminationFormProps = {
	examTypes: ExamTypeWithParameters[]
	source: ExamSource
	defaultExamTypeId?: string
	/** Values we already know, for example parsed from an imported file. */
	knownResults?: ResultValue[]
}

const errorMessages: Record<string, string> = {
	chooseExamination: 'Choose an examination first.',
	resultsRequired: 'Enter at least one result',
	invalidDate: 'Enter a valid date.',
	saveFailed: 'Could not save the examination.',
}

function messageFor(code: string) {
	return errorMessages[code] ?? code
}

export function ExaminationForm({
	examTypes,
	source,
	defaultExamTypeId = '',
	knownResults = [],
}: ExaminationFormProps) {
	const navigate = useNavigate()
	const [examTypeId, setExamTypeId] = useState(defaultExamTypeId)
	const [drafts, setDrafts] = useState(() =>
		draftsWithResults(parametersOf(examTypes, defaultExamTypeId), knownResults),
	)
	const [errorCode, setErrorCode] = useState<string | null>(null)
	const saveMutation = useSaveExamination()
	const hasExamType = examTypeId.length > 0
	const today = toDateInputValue(new Date())

	function handleExamTypeChange(newExamTypeId: string) {
		setExamTypeId(newExamTypeId)
		setDrafts(draftsWithResults(parametersOf(examTypes, newExamTypeId), knownResults))
	}

	function handleDraftChange(key: string, field: NumericField, text: string) {
		setDrafts((current) => updateDraft(current, key, field, text))
	}

	async function save(payload: ExaminationPayload) {
		try {
			const { id } = await saveMutation.mutateAsync(payload)
			await navigate({ to: '/results/$id', params: { id } })
		} catch {
			setErrorCode('saveFailed')
		}
	}

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault()
		if (!hasExamType) {
			setErrorCode('chooseExamination')
			return
		}
		const form = new FormData(event.currentTarget)
		const parsed = examinationInputSchema.safeParse(buildExaminationInput({ form, examTypeId, source, drafts }))
		if (!parsed.success) {
			setErrorCode(firstIssueMessage(parsed.error))
			return
		}
		setErrorCode(null)
		await save(parsed.data)
	}

	return (
		<form className="flex flex-col gap-8 surface-pad" onSubmit={handleSubmit} noValidate>
			<fieldset className="form-grid">
				<legend className="sr-only">Examination details</legend>
				<p className="field">
					<Label htmlFor="examTypeId">Examination</Label>
					<ExamTypeSelect
						id="examTypeId"
						examTypes={examTypes}
						value={examTypeId}
						onChange={handleExamTypeChange}
						placeholder="Choose an examination…"
					/>
				</p>
				<p className="field">
					<Label htmlFor="takenAt">Date taken</Label>
					<Input id="takenAt" name="takenAt" type="date" max={today} defaultValue={today} required />
				</p>
				<p className="field">
					<Label htmlFor="lab">Laboratory</Label>
					<Input id="lab" name="lab" placeholder="e.g. Diagnostyka, Kraków" maxLength={120} />
				</p>
				<p className="field">
					<Label htmlFor="notes">Notes</Label>
					<Textarea id="notes" name="notes" rows={1} maxLength={2000} placeholder="Fasting, medication…" />
				</p>
			</fieldset>

			{hasExamType && (
				<fieldset className="flex flex-col gap-3">
					<legend className="section-title mb-2">Results</legend>
					<ResultValuesEditor drafts={drafts} onChange={handleDraftChange} />
					<small className="field-hint">Leave a value empty to skip that parameter.</small>
				</fieldset>
			)}

			{errorCode && (
				<p role="alert" className="field-error">
					{messageFor(errorCode)}
				</p>
			)}

			<footer className="actions justify-end">
				<Button type="submit" size="lg" disabled={saveMutation.isPending}>
					{saveMutation.isPending ? 'Saving…' : 'Save examination'}
				</Button>
			</footer>
		</form>
	)
}
