import { zodResolver } from '@hookform/resolvers/zod'
import type { Examination, ExamSource, ExamType, ResultValue } from '@prisma/client'
import { useNavigate } from '@tanstack/react-router'
import { FormProvider, useFieldArray, useForm, useWatch } from 'react-hook-form'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { Textarea } from '@/shared/ui/textarea'
import { FormError } from '@/shared/components/form-error'
import { useCreateExamination } from '@/features/exams/api/mutations/create-examination-mutation'
import { useUpdateExamination } from '@/features/exams/api/mutations/update-examination-mutation'
import { ExamTypeSelect } from '@/features/exams/components/exam-type-select'
import { ResultValuesEditor } from '@/features/exams/components/result-values-editor'
import { draftsWithResults } from '@/features/exams/lib/drafts'
import { examinationEditDefaults, examinationFormDefaults, parametersOf } from '@/features/exams/lib/examination-form'
import { examinationFormSchema } from '@/features/exams/schemas/examination-form-schema'
import type { EditableExamination, ExaminationPayload, ExamTypeWithParameters } from '@/features/exams/types/exam-types'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { toDateInputValue } from '@/shared/lib/format'
import { InteractiveFieldset } from '@/shared/components/interactive-fieldset'

type ExaminationFormProps = {
	examTypes: ExamTypeWithParameters[]
	source: ExamSource
	defaultExamTypeId?: ExamType['id']
	/** Values we already know, for example parsed from an imported file. */
	knownResults?: ResultValue[]
	/** Filled when editing a saved examination. */
	examination?: EditableExamination
	/**
	 * Runs instead of opening the saved examination, e.g. to attach the imported photo first. It owns
	 * whatever comes next (navigation included) and must handle its own errors: the examination is saved.
	 */
	onSaved?: (examinationId: Examination['id']) => Promise<void>
}

type StartingValuesInput = Required<Omit<ExaminationFormProps, 'examination' | 'onSaved'>> &
	Pick<ExaminationFormProps, 'examination'>

/** The saved examination when editing, otherwise a new one with whatever we already know. */
function startingValues({ examTypes, source, defaultExamTypeId, knownResults, examination }: StartingValuesInput) {
	if (examination) return examinationEditDefaults(examTypes, examination)
	return examinationFormDefaults({ examTypes, examTypeId: defaultExamTypeId, source, knownResults })
}

export function ExaminationForm({
	examTypes,
	source,
	defaultExamTypeId = '',
	knownResults = [],
	examination,
	onSaved,
}: ExaminationFormProps) {
	const navigate = useNavigate()
	const { text } = useTranslation()
	const { mutateAsync: createExamination } = useCreateExamination()
	const { mutateAsync: updateExamination } = useUpdateExamination()
	const form = useForm({
		resolver: zodResolver(examinationFormSchema),
		defaultValues: startingValues({ examTypes, source, defaultExamTypeId, knownResults, examination }),
	})
	const {
		register,
		control,
		handleSubmit,
		setValue,
		setError,
		formState: { errors, isSubmitting },
	} = form
	const { fields: drafts, replace: replaceDrafts } = useFieldArray({ control, name: 'drafts' })
	const examTypeId = useWatch({ control, name: 'examTypeId' })
	const hasExamType = examTypeId.length > 0
	const draftsErrorCode = errors.drafts?.root?.message ?? errors.drafts?.message
	const today = toDateInputValue(new Date())
	const resultsToKeep = examination?.results ?? knownResults

	function handleExamTypeChange(newExamTypeId: ExamType['id']) {
		setValue('examTypeId', newExamTypeId, { shouldValidate: true })
		replaceDrafts(draftsWithResults(parametersOf(examTypes, newExamTypeId), resultsToKeep))
	}

	function saveExamination(payload: ExaminationPayload) {
		if (!examination) return createExamination(payload)
		return updateExamination({ id: examination.id, examination: payload })
	}

	/** The saved examination's id, or null after showing why saving failed. */
	async function trySaveExamination(payload: ExaminationPayload) {
		try {
			const { id } = await saveExamination(payload)
			return id
		} catch {
			setError('root', { message: 'saveFailed' })
			return null
		}
	}

	async function handleExaminationSubmit(payload: ExaminationPayload) {
		const savedId = await trySaveExamination(payload)
		if (!savedId) return
		if (onSaved) {
			await onSaved(savedId)
			return
		}
		await navigate({ to: '/results/$id', params: { id: savedId } })
	}

	return (
		<FormProvider {...form}>
			<form
				className="flex flex-col gap-8 surface-pad"
				onSubmit={handleSubmit(handleExaminationSubmit)}
				noValidate
			>
				<InteractiveFieldset>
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
							<FormError code={errors.examTypeId?.message} />
						</p>
						<p className="field">
							<Label htmlFor="takenAt">{text.examination.dateTaken}</Label>
							<Input
								id="takenAt"
								type="date"
								max={today}
								aria-invalid={Boolean(errors.takenAt)}
								{...register('takenAt')}
							/>
							<FormError code={errors.takenAt?.message} />
						</p>
						<p className="field">
							<Label htmlFor="lab">{text.examination.laboratory}</Label>
							<Input
								id="lab"
								placeholder={text.form.labPlaceholder}
								maxLength={120}
								{...register('lab')}
							/>
						</p>
						<p className="field">
							<Label htmlFor="notes">{text.examination.notes}</Label>
							<Textarea
								id="notes"
								rows={1}
								maxLength={2000}
								placeholder={text.form.notesPlaceholder}
								{...register('notes')}
							/>
						</p>
					</fieldset>

					{hasExamType && (
						<fieldset className="flex flex-col gap-3">
							<legend className="section-title mb-2">{text.examination.results}</legend>
							<ResultValuesEditor drafts={drafts} />
							<small className="field-hint">{text.form.skipHint}</small>
							<FormError code={draftsErrorCode} />
						</fieldset>
					)}

					<FormError code={errors.root?.message} />

					<footer className="actions justify-end">
						<Button type="submit" size="lg" disabled={isSubmitting}>
							{isSubmitting ? text.form.saving : text.form.save}
						</Button>
					</footer>
				</InteractiveFieldset>
			</form>
		</FormProvider>
	)
}
