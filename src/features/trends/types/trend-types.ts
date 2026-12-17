// Built from the Prisma models with Pick, like every other type in the app.
import type { Examination, ResultValue } from '@prisma/client'
import type { ExamTypeWithParameters, ResultFlag } from '@/features/exams/types/exam-types'

/** One measured (or projected) value of a parameter on a given day. */
export type TrendPoint = Pick<Examination, 'takenAt'> & Pick<ResultValue, 'value'> & { flag: ResultFlag }

/** The history of one parameter plus where a straight line says it goes next. */
export type ParameterTrend = Pick<ResultValue, 'key' | 'name' | 'unit' | 'refLow' | 'refHigh'> & {
	points: TrendPoint[]
	projection: TrendPoint | null
}

/** Examinations the trends are built from. */
export type TrendSource = Pick<Examination, 'takenAt' | 'results'>

export type TrendGroup = { examType: ExamTypeWithParameters; trends: ParameterTrend[]; examinationCount: number }

/** `outOfRange`: the last value already is. `leavingRange`: the next one probably will be. */
export type TrendOutlook = 'outOfRange' | 'leavingRange' | 'stable'

export type WatchEntry = { examType: ExamTypeWithParameters; trend: ParameterTrend; outlook: TrendOutlook }

/** A row for the chart. `projected` draws the dashed line from the last value to the projection. */
export type TrendChartRow = Pick<TrendPoint, 'flag'> & {
	/** `takenAt` in milliseconds, so Recharts can use a numeric time axis. */
	time: number
	value: ResultValue['value'] | null
	projected: ResultValue['value'] | null
	isProjection: boolean
}
