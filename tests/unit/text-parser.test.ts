import { describe, expect, it } from 'vitest'
import { examCatalog } from '@/features/exams/lib/catalog'
import { detectExamType } from '@/features/import/lib/detect-exam-type'
import { parseLabText } from '@/features/import/lib/text-parser'

const catalogEntry = (code: string) => {
	const entry = examCatalog.find((item) => item.code === code)
	if (!entry) throw new Error(`Missing catalogue entry ${code}`)
	return entry
}

const morphology = catalogEntry('MORF')
const fullMorphology = catalogEntry('MORF5')
const lipids = catalogEntry('LIPID')

describe('parseLabText', () => {
	it('reads value, unit and the printed range with Polish decimal commas', () => {
		const [result] = parseLabText('Hemoglobina 13,4 g/dl 12,0 - 16,0', morphology.parameters)
		expect(result).toEqual({
			key: 'HGB',
			name: 'Hemoglobina',
			value: 13.4,
			unit: 'g/dl',
			refLow: 12,
			refHigh: 16,
		})
	})

	it('falls back to the catalogue range when the report has none', () => {
		const [result] = parseLabText('PLT: 410', morphology.parameters)
		expect(result).toMatchObject({ key: 'PLT', value: 410, refLow: 150, refHigh: 400 })
	})

	it('understands one-sided ranges', () => {
		const results = parseLabText(
			['Cholesterol całkowity 201 mg/dl < 190', 'Cholesterol HDL 62 mg/dl > 45'].join('\n'),
			lipids.parameters,
		)
		expect(results).toEqual([
			expect.objectContaining({ key: 'CHOL', value: 201, refLow: null, refHigh: 190 }),
			expect.objectContaining({ key: 'HDL', value: 62, refLow: 45, refHigh: null }),
		])
	})

	it('does not confuse parameters sharing a prefix (MCH vs MCHC)', () => {
		const results = parseLabText('MCHC 33 g/dl\nMCH 29 pg', morphology.parameters)
		expect(results.map((result) => result.key)).toEqual(['MCHC', 'MCH'])
	})

	it('ignores unknown lines and keeps the first occurrence', () => {
		const text = 'Pacjent: Jan Kowalski\nHGB 13\nHGB 99\nUwagi: brak'
		expect(parseLabText(text, morphology.parameters)).toEqual([expect.objectContaining({ key: 'HGB', value: 13 })])
	})
})

describe('parseLabText with a 5-diff blood count', () => {
	const valueOf = (text: string) =>
		Object.fromEntries(parseLabText(text, fullMorphology.parameters).map(({ key, value }) => [key, value]))

	it('tells counts from percentages by the unit when the name is the same', () => {
		const report = [
			'Neutrofile 3,48 tys/µl 1,80 - 7,70',
			'Neutrofile 57,6 % 40,0 - 70,0',
			'Limfocyty 1,92 tys/µl 1,00 - 4,50',
			'Limfocyty 31,8 % 20,0 - 45,0',
			'Monocyty 0,45 tys/µl 0,20 - 1,00',
			'Monocyty 7,4 % 2,0 - 12,0',
			'Eozynofile 0,15 tys/µl < 0,50',
			'Eozynofile 2,5 % < 5,0',
			'Bazofile 0,04 tys/µl < 0,10',
			'Bazofile 0,7 % < 1,0',
		].join('\n')

		expect(valueOf(report)).toEqual({
			NEUT: 3.48,
			NEUT_PCT: 57.6,
			LYMPH: 1.92,
			LYMPH_PCT: 31.8,
			MONO: 0.45,
			MONO_PCT: 7.4,
			EOS: 0.15,
			EOS_PCT: 2.5,
			BASO: 0.04,
			BASO_PCT: 0.7,
		})
	})

	it('reads the analyser style of names (NEUT#, NEUT%) and a "%" written after the name', () => {
		const report =
			'NEUT# 3.48 10^3/ul\nNEUT% 57.6 %\nLimfocyty % 31,8 % 20,0 - 45,0\nRDW-CV 13,1 % 11,5 - 14,5\nMPV 10,2 fl'
		expect(valueOf(report)).toEqual({ NEUT: 3.48, NEUT_PCT: 57.6, LYMPH_PCT: 31.8, RDW: 13.1, MPV: 10.2 })
	})

	it('keeps the printed one-sided range', () => {
		const [eosinophils] = parseLabText('Eozynofile 2,5 % < 5,0', fullMorphology.parameters)
		expect(eosinophils).toEqual(expect.objectContaining({ key: 'EOS_PCT', refLow: null, refHigh: 5 }))
	})
})

describe('detectExamType', () => {
	const examTypes = examCatalog.map((entry, index) => ({ ...entry, id: String(index) }))

	it('picks the exam type with the most recognised parameters', () => {
		const detected = detectExamType('WBC 5\nHGB 13\nPLT 200\nGlukoza 90', examTypes)
		expect(detected?.examType.code).toBe('MORF')
		expect(detected?.results).toHaveLength(3)
	})

	it('picks the basic blood count when the report has no differential', () => {
		const detected = detectExamType(
			'Hemoglobina 13,4 g/dl\nLeukocyty 6,1 tys/µl\nPłytki krwi 250 tys/µl',
			examTypes,
		)
		expect(detected?.examType.code).toBe('MORF')
	})

	it('picks the 5-diff blood count when the report has the differential', () => {
		const report = 'Hemoglobina 13,4 g/dl\nLeukocyty 6,1 tys/µl\nNeutrofile 3,48 tys/µl\nNeutrofile 57,6 %'
		const detected = detectExamType(report, examTypes)
		expect(detected?.examType.code).toBe('MORF5')
		expect(detected?.results.map(({ key }) => key)).toEqual(['HGB', 'WBC', 'NEUT', 'NEUT_PCT'])
	})

	it('returns null when nothing matches', () => {
		expect(detectExamType('lorem ipsum', examTypes)).toBeNull()
	})
})
