import type { FieldArrayWithId } from 'react-hook-form'
import { useFormContext } from 'react-hook-form'
import { FormError } from '@/shared/components/form-error'
import { ResultValuesEditor } from '@/features/exams/components/result-values-editor'
import type { ExaminationFormValues } from '@/features/exams/schemas/examination-form-schema'
import { useTranslation } from '@/features/language/hooks/use-translation'

type ExaminationResultsFieldsProps = { drafts: FieldArrayWithId<ExaminationFormValues, 'drafts'>[] }

/** The result values of the chosen exam type. Lives inside `ExaminationForm`'s `FormProvider`. */
export function ExaminationResultsFields({ drafts }: ExaminationResultsFieldsProps) {
	const { text } = useTranslation()
	const {
		formState: { errors },
	} = useFormContext<ExaminationFormValues>()
	const draftsErrorCode = errors.drafts?.root?.message ?? errors.drafts?.message

	return (
		<fieldset className="flex flex-col gap-3">
			<legend className="section-title mb-2">{text.examination.results}</legend>
			<ResultValuesEditor drafts={drafts} />
			<small className="field-hint">{text.form.skipHint}</small>
			<FormError code={draftsErrorCode} />
		</fieldset>
	)
}
