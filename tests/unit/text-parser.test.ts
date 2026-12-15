import { describe, expect, it } from 'vitest'
import { examCatalog } from '@/features/exams/catalog'
import { detectExamType, parseLabText } from '@/features/import/parsers/text'

const catalogEntry = (code: string) => {
  const entry = examCatalog.find((item) => item.code === code)
  if (!entry) throw new Error(`Missing catalogue entry ${code}`)
  return entry
}

const morphology = catalogEntry('MORF')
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
    expect(parseLabText(text, morphology.parameters)).toEqual([
      expect.objectContaining({ key: 'HGB', value: 13 }),
    ])
  })
})

describe('detectExamType', () => {
  const examTypes = examCatalog.map((entry, index) => ({ ...entry, id: String(index) }))

  it('picks the exam type with the most recognised parameters', () => {
    const detected = detectExamType('WBC 5\nHGB 13\nPLT 200\nGlukoza 90', examTypes)
    expect(detected?.examType.code).toBe('MORF')
    expect(detected?.results).toHaveLength(3)
  })

  it('returns null when nothing matches', () => {
    expect(detectExamType('lorem ipsum', examTypes)).toBeNull()
  })
})
