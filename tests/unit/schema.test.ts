import { describe, expect, it } from 'vitest'
import { examinationFormSchema } from '@/features/exams/schemas/examination-form-schema'
import { examinationInputSchema, examinationUpdateSchema } from '@/features/exams/schemas/examination-schema'

const valid = {
	examTypeId: '65a1b2c3d4e5f60718293a4b',
	takenAt: new Date('2026-11-02'),
	lab: '  Diagnostyka  ',
	notes: '',
	source: 'MANUAL',
	results: [{ key: 'GLU', name: 'Glukoza', value: 92, unit: 'mg/dl', refLow: 70, refHigh: 99 }],
}

describe('examinationInputSchema', () => {
	it('trims text and turns empty strings into null', () => {
		const parsed = examinationInputSchema.parse(valid)
		expect(parsed.lab).toBe('Diagnostyka')
		expect(parsed.notes).toBeNull()
	})

	it('requires at least one result', () => {
		const parsed = examinationInputSchema.safeParse({ ...valid, results: [] })
		expect(parsed.success).toBe(false)
	})

	it('rejects malformed ids and invalid dates', () => {
		expect(examinationInputSchema.safeParse({ ...valid, examTypeId: 'nope' }).success).toBe(false)
		expect(examinationInputSchema.safeParse({ ...valid, takenAt: new Date('x') }).success).toBe(false)
	})
})

describe('examinationUpdateSchema', () => {
	it('validates the id and the examination together', () => {
		const parsed = examinationUpdateSchema.parse({ id: 'a'.repeat(24), examination: valid })
		expect(parsed.examination.lab).toBe('Diagnostyka')
		expect(examinationUpdateSchema.safeParse({ id: 'nope', examination: valid }).success).toBe(false)
		expect(
			examinationUpdateSchema.safeParse({ id: 'a'.repeat(24), examination: { ...valid, results: [] } }).success,
		).toBe(false)
	})
})

describe('examinationFormSchema', () => {
	const draft = { key: 'GLU', name: 'Glukoza', unit: 'mg/dl', value: '', refLow: '70', refHigh: '99' }
	const typed = {
		examTypeId: 'c'.repeat(24),
		takenAt: '2026-03-02',
		lab: '',
		notes: '',
		source: 'MANUAL' as const,
		drafts: [draft],
	}

	it('asks for an examination first', () => {
		const [issue] = examinationFormSchema.safeParse({ ...typed, examTypeId: '' }).error?.issues ?? []
		expect(issue).toMatchObject({ path: ['examTypeId'], message: 'chooseExamination' })
	})

	it('needs at least one typed value', () => {
		const [issue] = examinationFormSchema.safeParse(typed).error?.issues ?? []
		expect(issue).toMatchObject({ path: ['drafts'], message: 'resultsRequired' })
	})

	it('turns typed text into results, skipping empty rows', () => {
		const payload = examinationFormSchema.parse({ ...typed, drafts: [{ ...draft, value: '104,5' }] })
		expect(payload.results).toEqual([
			{ key: 'GLU', name: 'Glukoza', unit: 'mg/dl', value: 104.5, refLow: 70, refHigh: 99 },
		])
		expect(payload.lab).toBeNull()
		expect(payload.takenAt).toBeInstanceOf(Date)
	})
})
