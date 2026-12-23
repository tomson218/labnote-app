import { zodResolver } from '@hookform/resolvers/zod'
import type { Examination, ExamSource, ExamType, ResultValue } from '@prisma/client'
import { useNavigate } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { FormProvider, useFieldArray, useForm, useWatch } from 'react-hook-form'
import { FormError } from '@/shared/components/form-error'
import { SubmitButton } from '@/shared/components/submit-button'
import { useCreateExamination } from '@/features/exams/api/mutations/create-examination-mutation'
import { useUpdateExamination } from '@/features/exams/api/mutations/update-examination-mutation'
import { ExaminationDetailsFields } from '@/features/exams/components/examination-details-fields'
import { ExaminationResultsFields } from '@/features/exams/components/examination-results-fields'
import { draftsWithResults } from '@/features/exams/lib/drafts'
import {
	examinationEditDefaults,
	examinationFormDefaults,
	parametersOf,
	resultsToCarryOver,
} from '@/features/exams/lib/examination-form'
import { examinationFormSchema } from '@/features/exams/schemas/examination-form-schema'
import type { EditableExamination, ExaminationPayload, ExamTypeWithParameters } from '@/features/exams/types/exam-types'
import { useTranslation } from '@/features/language/hooks/use-translation'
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
	/** A way out next to Save, e.g. back to the result on the edit page. */
	cancelAction?: ReactNode
}

type StartingValuesInput = Required<Omit<ExaminationFormProps, 'examination' | 'onSaved' | 'cancelAction'>> &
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
	cancelAction,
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
		control,
		handleSubmit,
		setValue,
		setError,
		formState: { errors, isSubmitting },
	} = form
	const { fields: drafts, replace: replaceDrafts } = useFieldArray({ control, name: 'drafts' })
	const examTypeId = useWatch({ control, name: 'examTypeId' })
	const hasExamType = examTypeId.length > 0
	const resultsToKeep = resultsToCarryOver(examination, knownResults)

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
					<ExaminationDetailsFields
						examTypes={examTypes}
						examTypeId={examTypeId}
						onExamTypeChange={handleExamTypeChange}
					/>

					{hasExamType && <ExaminationResultsFields drafts={drafts} />}

					<FormError code={errors.root?.message} />

					<footer className="actions justify-end">
						{cancelAction}
						<SubmitButton isSubmitting={isSubmitting} label={text.form.save} busyLabel={text.form.saving} />
					</footer>
				</InteractiveFieldset>
			</form>
		</FormProvider>
	)
}
