import type { ExamSource, ExamType, ParameterDef, ResultValue } from '@prisma/client'
import { draftsWithResults } from '@/features/exams/lib/drafts'
import type { ExaminationFormValues } from '@/features/exams/schemas/examination-form-schema'
import type { ExamTypeWithParameters } from '@/features/exams/types/exam-types'
import { toDateInputValue } from '@/shared/lib/format'

type FormDefaultsInput = {
	examTypes: ExamTypeWithParameters[]
	examTypeId: ExamType['id']
	source: ExamSource
	knownResults: ResultValue[]
}

export function parametersOf(examTypes: ExamTypeWithParameters[], examTypeId: ExamType['id']): ParameterDef[] {
	return examTypes.find(({ id }) => id === examTypeId)?.parameters ?? []
}

/** The form's starting values: today, the chosen examination and any values we already know. */
export function examinationFormDefaults({
	examTypes,
	examTypeId,
	source,
	knownResults,
}: FormDefaultsInput): ExaminationFormValues {
	return {
		examTypeId,
		takenAt: toDateInputValue(new Date()),
		lab: '',
		notes: '',
		source,
		drafts: draftsWithResults(parametersOf(examTypes, examTypeId), knownResults),
	}
}
