import { describe, expect, it } from 'vitest'
import type { ExaminationListItem } from '@/features/exams/types/exam-types'
import { findVisit, pickExaminations, reportFormDefaults, toReportSearch } from '@/features/report/lib/report-selection'
import { reportSearchSchema } from '@/features/report/schemas/report-search-schema'
import type { VisitListItem } from '@/features/visits/types/visit-types'

const first = 'a'.repeat(24)
const second = 'b'.repeat(24)

function examination(id: string): ExaminationListItem {
	return {
		id,
		takenAt: new Date('2026-01-01'),
		lab: null,
		source: 'MANUAL',
		results: [],
		examType: { id: 'c'.repeat(24), code: 'CRP', name: 'CRP', category: 'Biochemia' },
	}
}

describe('pickExaminations', () => {
	it('keeps only the picked examinations in list order', () => {
		const picked = pickExaminations([examination(first), examination(second)], [second])
		expect(picked.map(({ id }) => id)).toEqual([second])
	})

	it('picks nothing without ids', () => {
		expect(pickExaminations([examination(first)])).toEqual([])
	})
})

describe('findVisit', () => {
	const visit: VisitListItem = {
		id: first,
		visitedAt: new Date(),
		doctor: 'dr Lis',
		specialty: null,
		notes: null,
		examinationIds: [],
	}

	it('finds the chosen visit or returns null', () => {
		expect(findVisit([visit], first)).toBe(visit)
		expect(findVisit([visit], undefined)).toBeNull()
	})
})

describe('report form', () => {
	it('starts from the current URL', () => {
		expect(reportFormDefaults({ ids: [first] })).toEqual({ ids: [first], visit: '' })
	})

	it('turns checked boxes and the visit into search params', () => {
		expect(toReportSearch({ ids: [first, second], visit: first })).toEqual({ ids: [first, second], visit: first })
	})

	it('leaves empty choices out of the URL', () => {
		expect(toReportSearch({ ids: [], visit: '' })).toEqual({ ids: undefined, visit: undefined })
	})
})

describe('reportSearchSchema', () => {
	it('drops a tampered search instead of failing the page', () => {
		expect(reportSearchSchema.parse({ ids: ['nope'], visit: 'x' })).toEqual({ ids: undefined, visit: undefined })
	})
})
