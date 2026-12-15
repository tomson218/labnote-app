import { describe, expect, it } from 'vitest'
import type { ExaminationListItem } from '@/features/exams/types/exam-types'
import { linkedExaminationsOf } from '@/features/visits/lib/linked-examinations'
import { readVisitForm } from '@/features/visits/lib/visit-form'
import { splitVisits } from '@/features/visits/lib/visit-timeline'
import { visitInputSchema } from '@/features/visits/schemas/visit-schema'
import type { VisitListItem } from '@/features/visits/types/visit-types'

const examId = 'a'.repeat(24)

function visit(id: string, date: string): VisitListItem {
	return { id, visitedAt: new Date(date), doctor: 'dr Nowak', specialty: null, notes: null, examinationIds: [] }
}

function examination(id: string): ExaminationListItem {
	return {
		id,
		takenAt: new Date('2026-01-01'),
		lab: null,
		source: 'MANUAL',
		results: [],
		examType: { id: 'b'.repeat(24), code: 'GLU', name: 'Glukoza na czczo', category: 'Biochemia' },
	}
}

describe('splitVisits', () => {
	it('puts planned visits first, soonest first, and keeps past ones newest first', () => {
		const now = new Date('2026-06-01')
		const visits = [visit('far', '2026-09-01'), visit('soon', '2026-06-10'), visit('past', '2026-05-01')]
		const { upcoming, past } = splitVisits(visits, now)
		expect(upcoming.map(({ id }) => id)).toEqual(['soon', 'far'])
		expect(past.map(({ id }) => id)).toEqual(['past'])
	})
})

describe('readVisitForm', () => {
	it('reads every checked examination', () => {
		const form = new FormData()
		form.set('visitedAt', '2026-06-10T09:30')
		form.set('doctor', 'dr Nowak')
		form.append('examinationIds', examId)
		form.append('examinationIds', 'c'.repeat(24))
		const values = readVisitForm(form)
		expect(values.examinationIds).toEqual([examId, 'c'.repeat(24)])
		expect(values.specialty).toBe('')
	})
})

describe('visitInputSchema', () => {
	const valid = { visitedAt: new Date(), doctor: ' dr Nowak ', specialty: '', notes: '', examinationIds: [examId] }

	it('trims text and stores empty fields as null', () => {
		expect(visitInputSchema.parse(valid)).toMatchObject({ doctor: 'dr Nowak', specialty: null, notes: null })
	})

	it('needs a doctor and a valid date', () => {
		expect(visitInputSchema.safeParse({ ...valid, doctor: ' ' }).error?.issues[0]?.message).toBe('doctorRequired')
		expect(visitInputSchema.safeParse({ ...valid, visitedAt: new Date('nope') }).error?.issues[0]?.message).toBe(
			'invalidDate',
		)
	})

	it('rejects ids that are not MongoDB ids', () => {
		expect(visitInputSchema.safeParse({ ...valid, examinationIds: ['x'] }).success).toBe(false)
	})
})

describe('linkedExaminationsOf', () => {
	it('keeps the picked order and skips deleted examinations', () => {
		const second = 'd'.repeat(24)
		const linked = linkedExaminationsOf({ examinationIds: [second, 'gone', examId] }, [
			examination(examId),
			examination(second),
		])
		expect(linked.map(({ id }) => id)).toEqual([second, examId])
	})
})
