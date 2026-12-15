import type { ExamSource, ParameterDef } from '@prisma/client'
import type { z } from 'zod'
import { resultsFromDrafts, type ResultDraft } from '@/features/exams/lib/drafts'
import type { ExamTypeWithParameters } from '@/features/exams/types/exam-types'

type FormValues = {
	form: FormData
	examTypeId: string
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

export function firstIssueMessage({ issues }: z.ZodError) {
	const [firstIssue] = issues
	return firstIssue?.message ?? 'invalidForm'
}

export function parametersOf(examTypes: ExamTypeWithParameters[], examTypeId: string): ParameterDef[] {
	return examTypes.find(({ id }) => id === examTypeId)?.parameters ?? []
}
