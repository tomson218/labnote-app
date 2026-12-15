import { describe, expect, it } from 'vitest'
import { examinationInputSchema } from '@/features/exams/schema'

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
    expect(examinationInputSchema.safeParse({ ...valid, takenAt: new Date('x') }).success).toBe(
      false,
    )
  })
})
