import type { ExamSource, ExamType, ParameterDef } from '@prisma/client'
import { resultsFromDrafts, type ResultDraft } from '@/features/exams/lib/drafts'
import type { ExamTypeWithParameters } from '@/features/exams/types/exam-types'

type FormValues = {
	form: FormData
	examTypeId: ExamType['id']
	source: ExamSource
	drafts: ResultDraft[]
}

function readTextField(form: FormData, name: string) {
	return String(form.get(name) ?? '')
}

/** Collects everything the user typed into the shape the server expects (validated afterwards). */
export function buildExaminationInput({ form, examTypeId, source, drafts }: FormValues) {
	return {
		examTypeId,
		takenAt: new Date(readTextField(form, 'takenAt')),
		lab: readTextField(form, 'lab'),
		notes: readTextField(form, 'notes'),
		source,
		results: resultsFromDrafts(drafts),
	}
}

export function parametersOf(examTypes: ExamTypeWithParameters[], examTypeId: ExamType['id']): ParameterDef[] {
	return examTypes.find(({ id }) => id === examTypeId)?.parameters ?? []
}
