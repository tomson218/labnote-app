import type { ExamType } from '@prisma/client'
import { useFormContext } from 'react-hook-form'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { Textarea } from '@/shared/ui/textarea'
import { FormError } from '@/shared/components/form-error'
import { ExamTypeSelect } from '@/features/exams/components/exam-type-select'
import type { ExaminationFormValues } from '@/features/exams/schemas/examination-form-schema'
import type { ExamTypeWithParameters } from '@/features/exams/types/exam-types'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { toDateInputValue } from '@/shared/lib/format'

type ExaminationDetailsFieldsProps = {
	examTypes: ExamTypeWithParameters[]
	examTypeId: ExamType['id']
	onExamTypeChange: (examTypeId: ExamType['id']) => void
}

/** Which examination, when, where, and notes. Lives inside `ExaminationForm`'s `FormProvider`. */
export function ExaminationDetailsFields({ examTypes, examTypeId, onExamTypeChange }: ExaminationDetailsFieldsProps) {
	const { text } = useTranslation()
	const {
		register,
		formState: { errors },
	} = useFormContext<ExaminationFormValues>()
	const today = toDateInputValue(new Date())

	return (
		<fieldset className="form-grid">
			<legend className="sr-only">{text.form.details}</legend>
			<p className="field">
				<Label htmlFor="examTypeId">{text.form.examination}</Label>
				<ExamTypeSelect
					id="examTypeId"
					examTypes={examTypes}
					value={examTypeId}
					onChange={onExamTypeChange}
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
				<Input id="lab" placeholder={text.form.labPlaceholder} maxLength={120} {...register('lab')} />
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
	)
}
