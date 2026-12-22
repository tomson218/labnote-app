import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import { Controller, useForm } from 'react-hook-form'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { Textarea } from '@/shared/ui/textarea'
import { FormError } from '@/shared/components/form-error'
import { SubmitButton } from '@/shared/components/submit-button'
import { ExaminationPicker } from '@/features/exams/components/examination-picker'
import type { ExaminationListItem } from '@/features/exams/types/exam-types'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { useCreateVisit } from '@/features/visits/api/mutations/create-visit-mutation'
import { useUpdateVisit } from '@/features/visits/api/mutations/update-visit-mutation'
import { DoctorInput } from '@/features/visits/components/doctor-input'
import { SpecialtySelect } from '@/features/visits/components/specialty-select'
import { visitFormDefaults } from '@/features/visits/lib/visit-form'
import { visitFormSchema } from '@/features/visits/schemas/visit-form-schema'
import type { VisitListItem, VisitPayload } from '@/features/visits/types/visit-types'
import { InteractiveFieldset } from '@/shared/components/interactive-fieldset'

type VisitFormProps = {
	examinations: ExaminationListItem[]
	/** Doctors from earlier visits, offered in the doctor field. */
	doctors: string[]
	/** Filled when editing an existing visit. */
	visit?: VisitListItem
	/** Examinations ticked on a new visit, e.g. from "Add to a visit" on a result page. */
	preselectedExaminationIds?: VisitListItem['examinationIds']
}

export function VisitForm({ examinations, doctors, visit, preselectedExaminationIds }: VisitFormProps) {
	const { text } = useTranslation()
	const navigate = useNavigate()
	const { mutateAsync: createVisit } = useCreateVisit()
	const { mutateAsync: updateVisit } = useUpdateVisit()
	const defaultValues = visitFormDefaults(visit, preselectedExaminationIds)
	const {
		register,
		control,
		handleSubmit,
		setError,
		formState: { errors, isSubmitting },
	} = useForm({ resolver: zodResolver(visitFormSchema), defaultValues })

	async function saveVisit(payload: VisitPayload) {
		if (visit) {
			await updateVisit({ id: visit.id, visit: payload })
			return
		}
		await createVisit(payload)
	}

	async function handleVisitSubmit(payload: VisitPayload) {
		try {
			await saveVisit(payload)
			await navigate({ to: '/visits' })
		} catch {
			setError('root', { message: 'visitSaveFailed' })
		}
	}

	return (
		<form className="flex flex-col gap-8 surface-pad" onSubmit={handleSubmit(handleVisitSubmit)} noValidate>
			<InteractiveFieldset>
				<fieldset className="form-grid">
					<legend className="sr-only">{text.visits.newTitle}</legend>
					<p className="field">
						<Label htmlFor="visitedAt">{text.visits.date}</Label>
						<Input
							id="visitedAt"
							type="datetime-local"
							aria-invalid={Boolean(errors.visitedAt)}
							{...register('visitedAt')}
						/>
						<FormError code={errors.visitedAt?.message} />
					</p>
					<p className="field">
						<Label htmlFor="doctor">{text.visits.doctor}</Label>
						<DoctorInput
							registration={register('doctor')}
							isInvalid={Boolean(errors.doctor)}
							doctors={doctors}
						/>
						<FormError code={errors.doctor?.message} />
					</p>
					<p className="field">
						<Label htmlFor="specialty">{text.visits.specialty}</Label>
						<SpecialtySelect
							registration={register('specialty')}
							savedSpecialty={defaultValues.specialty}
						/>
					</p>
					<p className="field sm:col-span-2">
						<Label htmlFor="notes">{text.visits.notes}</Label>
						<Textarea
							id="notes"
							rows={5}
							maxLength={5000}
							placeholder={text.visits.notesPlaceholder}
							{...register('notes')}
						/>
					</p>
				</fieldset>

				<Controller
					control={control}
					name="examinationIds"
					render={({ field }) => (
						<ExaminationPicker
							legend={text.visits.examinations}
							emptyText={text.visits.noExaminations}
							examinations={examinations}
							name="examinationIds"
							selectedIds={field.value}
							onSelectedIdsChange={field.onChange}
						/>
					)}
				/>

				<FormError code={errors.root?.message} />

				<footer className="actions justify-end">
					<SubmitButton isSubmitting={isSubmitting} label={text.visits.save} busyLabel={text.visits.saving} />
				</footer>
			</InteractiveFieldset>
		</form>
	)
}
