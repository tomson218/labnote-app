import { useNavigate } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { Textarea } from '@/shared/ui/textarea'
import { ExaminationPicker } from '@/features/exams/components/examination-picker'
import type { ExaminationListItem } from '@/features/exams/types/exam-types'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { translateError } from '@/features/language/lib/translate-error'
import { readVisitForm } from '@/features/visits/lib/visit-form'
import { toDateTimeInputValue } from '@/features/visits/lib/visit-timeline'
import { useUpdateVisit } from '@/features/visits/api/mutations/update-visit-mutation'
import { useCreateVisit } from '@/features/visits/api/mutations/create-visit-mutation'
import { visitInputSchema } from '@/features/visits/schemas/visit-schema'
import type { VisitListItem, VisitPayload } from '@/features/visits/types/visit-types'
import { firstIssueMessage } from '@/shared/lib/validation'

type VisitFormProps = {
	examinations: ExaminationListItem[]
	/** Filled when editing an existing visit. */
	visit?: VisitListItem
}

export function VisitForm({ examinations, visit }: VisitFormProps) {
	const { text } = useTranslation()
	const navigate = useNavigate()
	const { mutateAsync: createVisit, isPending: isCreating } = useCreateVisit()
	const { mutateAsync: updateVisit, isPending: isUpdating } = useUpdateVisit()
	const [errorCode, setErrorCode] = useState<string | null>(null)
	const isPending = isCreating || isUpdating
	const defaultDate = toDateTimeInputValue(visit?.visitedAt ?? new Date())

	async function persist(payload: VisitPayload) {
		if (visit) {
			await updateVisit({ id: visit.id, visit: payload })
			return
		}
		await createVisit(payload)
	}

	async function save(payload: VisitPayload) {
		try {
			await persist(payload)
			await navigate({ to: '/visits' })
		} catch {
			setErrorCode('visitSaveFailed')
		}
	}

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault()
		const parsed = visitInputSchema.safeParse(readVisitForm(new FormData(event.currentTarget)))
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
				<legend className="sr-only">{text.visits.newTitle}</legend>
				<p className="field">
					<Label htmlFor="visitedAt">{text.visits.date}</Label>
					<Input id="visitedAt" name="visitedAt" type="datetime-local" defaultValue={defaultDate} required />
				</p>
				<p className="field">
					<Label htmlFor="doctor">{text.visits.doctor}</Label>
					<Input
						id="doctor"
						name="doctor"
						maxLength={120}
						placeholder={text.visits.doctorPlaceholder}
						defaultValue={visit?.doctor}
						required
					/>
				</p>
				<p className="field">
					<Label htmlFor="specialty">{text.visits.specialty}</Label>
					<Input
						id="specialty"
						name="specialty"
						maxLength={120}
						placeholder={text.visits.specialtyPlaceholder}
						defaultValue={visit?.specialty ?? ''}
					/>
				</p>
				<p className="field sm:col-span-2">
					<Label htmlFor="notes">{text.visits.notes}</Label>
					<Textarea
						id="notes"
						name="notes"
						rows={5}
						maxLength={5000}
						placeholder={text.visits.notesPlaceholder}
						defaultValue={visit?.notes ?? ''}
					/>
				</p>
			</fieldset>

			<ExaminationPicker
				legend={text.visits.examinations}
				emptyText={text.visits.noExaminations}
				examinations={examinations}
				name="examinationIds"
				defaultSelectedIds={visit?.examinationIds}
			/>

			{errorCode && (
				<p role="alert" className="field-error">
					{translateError(text, errorCode)}
				</p>
			)}

			<footer className="actions justify-end">
				<Button type="submit" size="lg" disabled={isPending}>
					{isPending ? text.visits.saving : text.visits.save}
				</Button>
			</footer>
		</form>
	)
}
