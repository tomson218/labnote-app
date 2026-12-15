// Runs against the second MongoDB (mongo-test). See tests/setup/integration.ts.
import { describe, expect, it } from 'vitest'
import { examCatalog } from '@/features/exams/catalog'
import {
  createExamination,
  deleteExamination,
  getExamination,
  listExaminations,
  listExamTypes,
} from '@/features/exams/repository'
import { examinationInputSchema } from '@/features/exams/schema'
import { seedCatalog } from '@/features/exams/seed-catalog'
import type { ExaminationInput } from '@/features/exams/types'
import { db } from '@/lib/db'

async function seededTypes() {
  await seedCatalog(db)
  const types = await listExamTypes()
  const byCode = (code: string) => {
    const type = types.find((item) => item.code === code)
    if (!type) throw new Error(`Missing ${code}`)
    return type
  }
  return { morphology: byCode('MORF'), glucose: byCode('GLU') }
}

const examination = (
  examTypeId: string,
  overrides: Partial<ExaminationInput> = {},
): ExaminationInput => ({
  examTypeId,
  takenAt: new Date('2026-10-01'),
  lab: 'Diagnostyka',
  notes: null,
  source: 'MANUAL',
  results: [{ key: 'GLU', name: 'Glukoza', value: 104, unit: 'mg/dl', refLow: 70, refHigh: 99 }],
  ...overrides,
})

describe('exam catalogue', () => {
  it('seeds idempotently', async () => {
    await seedCatalog(db)
    await seedCatalog(db)
    expect(await db.examType.count()).toBe(examCatalog.length)
  })

  it('stores composite parameter definitions', async () => {
    const { morphology } = await seededTypes()
    expect(morphology.parameters.find((p) => p.key === 'HGB')).toMatchObject({
      unit: 'g/dl',
      refLow: 12,
      refHigh: 16,
    })
  })
})

describe('examinations repository', () => {
  it('creates and reads an examination with embedded results', async () => {
    const { glucose } = await seededTypes()
    const input = examinationInputSchema.parse(examination(glucose.id, { notes: 'na czczo' }))

    const { id } = await createExamination(input)
    const stored = await getExamination(id)

    expect(stored).toMatchObject({
      lab: 'Diagnostyka',
      notes: 'na czczo',
      examType: { code: 'GLU' },
      results: [{ key: 'GLU', value: 104 }],
    })
  })

  it('lists newest first and filters by exam type', async () => {
    const { glucose, morphology } = await seededTypes()
    await createExamination(examination(glucose.id, { takenAt: new Date('2026-01-01') }))
    await createExamination(examination(glucose.id, { takenAt: new Date('2026-06-01') }))
    await createExamination(examination(morphology.id))

    const all = await listExaminations()
    expect(all).toHaveLength(3)
    expect(all.map((item) => item.takenAt.toISOString().slice(0, 7))).toEqual([
      '2026-10',
      '2026-06',
      '2026-01',
    ])

    const onlyGlucose = await listExaminations({ examTypeId: glucose.id })
    expect(onlyGlucose).toHaveLength(2)
    expect(onlyGlucose.every((item) => item.examType.code === 'GLU')).toBe(true)
  })

  it('deletes an examination', async () => {
    const { glucose } = await seededTypes()
    const { id } = await createExamination(examination(glucose.id))

    await deleteExamination(id)

    expect(await getExamination(id)).toBeNull()
  })
})
