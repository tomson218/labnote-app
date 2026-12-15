// All feature types are derived from Prisma models with Pick/Omit — do not redeclare shapes.
import type { Examination, ExamType, ResultValue } from '@prisma/client'

export type ExamTypeSummary = Pick<ExamType, 'id' | 'code' | 'name' | 'category'>

export type ExamTypeWithParameters = Pick<
  ExamType,
  'id' | 'code' | 'name' | 'category' | 'parameters'
>

/** Catalogue entry as written in code, before Mongo assigns an id. */
export type ExamTypeSeed = Omit<ExamType, 'id'>

export type ExaminationInput = Omit<Examination, 'id' | 'createdAt' | 'updatedAt'>

export type ExaminationListItem = Pick<
  Examination,
  'id' | 'takenAt' | 'lab' | 'source' | 'results'
> & {
  examType: ExamTypeSummary
}

export type RangeInput = Pick<ResultValue, 'value' | 'refLow' | 'refHigh'>

export type ResultFlag = 'low' | 'normal' | 'high' | 'unknown'
