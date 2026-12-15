import { describe, expect, it } from 'vitest'
import type { ExaminationListItem } from '@/features/exams/types/exam-types'
import { findVisit, pickExaminations, readReportForm } from '@/features/report/lib/report-selection'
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

describe('readReportForm', () => {
	it('turns checked boxes and the visit into search params', () => {
		const form = new FormData()
		form.append('ids', first)
		form.append('ids', second)
		form.set('visit', first)
		expect(readReportForm(form)).toEqual({ ids: [first, second], visit: first })
	})

	it('leaves empty choices out of the URL', () => {
		const form = new FormData()
		form.set('visit', '')
		expect(readReportForm(form)).toEqual({ ids: undefined, visit: undefined })
	})
})

describe('reportSearchSchema', () => {
	it('drops a tampered search instead of failing the page', () => {
		expect(reportSearchSchema.parse({ ids: ['nope'], visit: 'x' })).toEqual({ ids: undefined, visit: undefined })
	})
})
