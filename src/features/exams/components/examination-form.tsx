import type { ExamSource, ExamType, ResultValue } from '@prisma/client'
import { useNavigate } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { Textarea } from '@/shared/ui/textarea'
import { ExamTypeSelect } from '@/features/exams/components/exam-type-select'
import { ResultValuesEditor } from '@/features/exams/components/result-values-editor'
import { draftsWithResults, updateDraft, type NumericField } from '@/features/exams/lib/drafts'
import { buildExaminationInput, parametersOf } from '@/features/exams/lib/examination-form'
import { examinationInputSchema } from '@/features/exams/schemas/examination-schema'
import { useCreateExamination } from '@/features/exams/api/mutations/create-examination-mutation'
import type { ExaminationPayload, ExamTypeWithParameters } from '@/features/exams/types/exam-types'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { translateError } from '@/features/language/lib/translate-error'
import { toDateInputValue } from '@/shared/lib/format'
import { firstIssueMessage } from '@/shared/lib/validation'

type ExaminationFormProps = {
	examTypes: ExamTypeWithParameters[]
	source: ExamSource
	defaultExamTypeId?: ExamType['id']
	/** Values we already know, for example parsed from an imported file. */
	knownResults?: ResultValue[]
}

export function ExaminationForm({
	examTypes,
	source,
	defaultExamTypeId = '',
	knownResults = [],
}: ExaminationFormProps) {
	const navigate = useNavigate()
	const { text } = useTranslation()
	const [examTypeId, setExamTypeId] = useState(defaultExamTypeId)
	const [drafts, setDrafts] = useState(() =>
		draftsWithResults(parametersOf(examTypes, defaultExamTypeId), knownResults),
	)
	const [errorCode, setErrorCode] = useState<string | null>(null)
	const { mutateAsync: createExamination, isPending } = useCreateExamination()
	const hasExamType = examTypeId.length > 0
	const today = toDateInputValue(new Date())

	function handleExamTypeChange(newExamTypeId: ExamType['id']) {
		setExamTypeId(newExamTypeId)
		setDrafts(draftsWithResults(parametersOf(examTypes, newExamTypeId), knownResults))
	}

	function handleDraftChange(key: ResultValue['key'], field: NumericField, typedValue: string) {
		setDrafts((current) => updateDraft(current, key, field, typedValue))
	}

	async function save(payload: ExaminationPayload) {
		try {
			const { id } = await createExamination(payload)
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
				<legend className="sr-only">{text.form.details}</legend>
				<p className="field">
					<Label htmlFor="examTypeId">{text.form.examination}</Label>
					<ExamTypeSelect
						id="examTypeId"
						examTypes={examTypes}
						value={examTypeId}
						onChange={handleExamTypeChange}
						placeholder={text.form.chooseExamination}
					/>
				</p>
				<p className="field">
					<Label htmlFor="takenAt">{text.examination.dateTaken}</Label>
					<Input id="takenAt" name="takenAt" type="date" max={today} defaultValue={today} required />
				</p>
				<p className="field">
					<Label htmlFor="lab">{text.examination.laboratory}</Label>
					<Input id="lab" name="lab" placeholder={text.form.labPlaceholder} maxLength={120} />
				</p>
				<p className="field">
					<Label htmlFor="notes">{text.examination.notes}</Label>
					<Textarea
						id="notes"
						name="notes"
						rows={1}
						maxLength={2000}
						placeholder={text.form.notesPlaceholder}
					/>
				</p>
			</fieldset>

			{hasExamType && (
				<fieldset className="flex flex-col gap-3">
					<legend className="section-title mb-2">{text.examination.results}</legend>
					<ResultValuesEditor drafts={drafts} onChange={handleDraftChange} />
					<small className="field-hint">{text.form.skipHint}</small>
				</fieldset>
			)}

			{errorCode && (
				<p role="alert" className="field-error">
					{translateError(text, errorCode)}
				</p>
			)}

			<footer className="actions justify-end">
				<Button type="submit" size="lg" disabled={isPending}>
					{isPending ? text.form.saving : text.form.save}
				</Button>
			</footer>
		</form>
	)
}
