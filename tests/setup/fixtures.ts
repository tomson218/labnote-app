import type { ParameterDef } from '@prisma/client'
import type { ExaminationListItem, ExamTypeSummary, ExamTypeWithParameters } from '@/features/exams/types/exam-types'
import type { ParameterTrend } from '@/features/trends/types/trend-types'
import type { VisitListItem } from '@/features/visits/types/visit-types'

export const examinationId = 'a'.repeat(24)
export const visitId = 'b'.repeat(24)
export const examTypeId = 'c'.repeat(24)

export const glucoseParameter: ParameterDef = {
	key: 'GLU',
	name: 'Glukoza',
	unit: 'mg/dl',
	refLow: 70,
	refHigh: 99,
	aliases: [],
}

const glucoseSummary: ExamTypeSummary = { id: examTypeId, code: 'GLU', name: 'Glukoza na czczo', category: 'Biochemia' }

export const glucoseExamType: ExamTypeWithParameters = { ...glucoseSummary, parameters: [glucoseParameter] }

export function examinationWith(value: number, overrides: Partial<ExaminationListItem> = {}): ExaminationListItem {
	return {
		id: examinationId,
		takenAt: new Date('2026-03-02T08:00:00Z'),
		lab: 'Diagnostyka',
		source: 'MANUAL',
		results: [{ key: 'GLU', name: 'Glukoza', unit: 'mg/dl', value, refLow: 70, refHigh: 99 }],
		examType: glucoseSummary,
		...overrides,
	}
}

export function visitWith(overrides: Partial<VisitListItem> = {}): VisitListItem {
	return {
		id: visitId,
		visitedAt: new Date('2026-04-10T09:30:00Z'),
		doctor: 'dr Anna Lis',
		specialty: 'internist',
		notes: 'Ask about the glucose.',
		examinationIds: [examinationId],
		...overrides,
	}
}

export const risingGlucoseTrend: ParameterTrend = {
	key: 'GLU',
	name: 'Glukoza',
	unit: 'mg/dl',
	refLow: 70,
	refHigh: 99,
	points: [
		{ takenAt: new Date('2026-01-01'), value: 80, flag: 'normal' },
		{ takenAt: new Date('2026-01-31'), value: 90, flag: 'normal' },
		{ takenAt: new Date('2026-03-02'), value: 98, flag: 'normal' },
	],
	projection: { takenAt: new Date('2026-04-01'), value: 107, flag: 'high' },
}
