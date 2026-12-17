// Every type here is built from the Prisma models with Pick/Omit, so it never drifts from the database.
import type { Examination, ExamType, ParameterDef, ResultValue } from '@prisma/client'

export type ExamTypeSummary = Pick<ExamType, 'id' | 'code' | 'name' | 'category'>

export type ExamTypeWithParameters = Pick<ExamType, 'id' | 'code' | 'name' | 'category' | 'parameters'>

/** A catalogue entry written in code, before MongoDB gives it an id. */
export type ExamTypeSeed = Omit<ExamType, 'id'>

export type ExaminationInput = Omit<Examination, 'id' | 'createdAt' | 'updatedAt'>

/** What the browser sends — the server adds the owner (`userId`) from the session. */
export type ExaminationPayload = Omit<ExaminationInput, 'userId'>

export type ExaminationUpdate = { id: Examination['id']; examination: ExaminationPayload }

/** The stored examination the edit form starts from. */
export type EditableExamination = Pick<
	Examination,
	'id' | 'examTypeId' | 'takenAt' | 'lab' | 'notes' | 'source' | 'results'
>

export type ExaminationFilter = Partial<Pick<Examination, 'examTypeId'>>

export type ExaminationListItem = Pick<Examination, 'id' | 'takenAt' | 'lab' | 'source' | 'results'> & {
	examType: ExamTypeSummary
}

export type RangeInput = Pick<ResultValue, 'value' | 'refLow' | 'refHigh'>

export type ReferenceRange = Pick<ResultValue, 'refLow' | 'refHigh'>

export type ResultFlag = 'low' | 'normal' | 'high' | 'unknown'

export type ParameterLabel = Pick<ParameterDef, 'name' | 'key' | 'aliases'>
