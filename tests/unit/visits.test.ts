import { describe, expect, it } from 'vitest'
import { en } from '@/features/language/translations/en'
import { knownDoctors, specialtyName } from '@/features/visits/lib/specialties'
import type { ExaminationListItem } from '@/features/exams/types/exam-types'
import { linkedExaminationsOf } from '@/features/visits/lib/linked-examinations'
import { visitFormDefaults } from '@/features/visits/lib/visit-form'
import { visitFormSchema } from '@/features/visits/schemas/visit-form-schema'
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

describe('visitFormDefaults', () => {
	it('starts empty for a new visit', () => {
		expect(visitFormDefaults()).toMatchObject({ doctor: '', specialty: '', notes: '', examinationIds: [] })
	})

	it('fills in the visit being edited', () => {
		const values = visitFormDefaults(visit('v1', '2026-06-10T09:30:00'))
		expect(values.visitedAt).toBe('2026-06-10T09:30')
		expect(values.specialty).toBe('')
	})
})

describe('visitFormSchema', () => {
	const typed = {
		visitedAt: '2026-06-10T09:30',
		doctor: 'dr Nowak',
		specialty: '',
		notes: '',
		examinationIds: [examId],
	}

	it('turns the typed text into the payload the server expects', () => {
		const payload = visitFormSchema.parse(typed)
		expect(payload.visitedAt).toBeInstanceOf(Date)
		expect(payload).toMatchObject({ doctor: 'dr Nowak', specialty: null, examinationIds: [examId] })
	})

	it('reports problems on the field that has them', () => {
		const [issue] = visitFormSchema.safeParse({ ...typed, doctor: '' }).error?.issues ?? []
		expect(issue).toMatchObject({ path: ['doctor'], message: 'doctorRequired' })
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

describe('knownDoctors', () => {
	it('lists each doctor once, trimmed and sorted', () => {
		const visits = [{ doctor: 'dr House ' }, { doctor: 'dr Anna Lis' }, { doctor: 'dr House' }, { doctor: ' ' }]
		expect(knownDoctors(visits)).toEqual(['dr Anna Lis', 'dr House'])
	})
})

describe('specialtyName', () => {
	it('translates known types and shows old free text as it was typed', () => {
		expect(specialtyName(en, 'cardiologist')).toBe('Cardiologist')
		expect(specialtyName(en, 'alergolog')).toBe('alergolog')
	})
})
