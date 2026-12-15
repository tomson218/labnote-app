import { describe, expect, it } from 'vitest'
import { draftsFromParameters, draftsWithResults, resultsFromDrafts } from '@/features/exams/drafts'

const parameters = [
  { key: 'HGB', name: 'Hemoglobina', unit: 'g/dl', refLow: 12, refHigh: 16, aliases: [] },
  { key: 'PLT', name: 'Płytki krwi', unit: 'tys/µl', refLow: 150, refHigh: null, aliases: [] },
]

describe('drafts', () => {
  it('creates empty rows with prefilled reference ranges', () => {
    expect(draftsFromParameters(parameters)).toEqual([
      { key: 'HGB', name: 'Hemoglobina', unit: 'g/dl', value: '', refLow: '12', refHigh: '16' },
      { key: 'PLT', name: 'Płytki krwi', unit: 'tys/µl', value: '', refLow: '150', refHigh: '' },
    ])
  })

  it('fills rows with known results', () => {
    const known = [
      { key: 'HGB', name: 'Hemoglobina', unit: 'g/dl', value: 13.4, refLow: 11, refHigh: 15 },
    ]
    expect(draftsWithResults(parameters, known)[0]).toMatchObject({
      value: '13.4',
      refLow: '11',
      refHigh: '15',
    })
  })

  it('converts drafts back to results, skipping empty values and accepting commas', () => {
    const drafts = draftsFromParameters(parameters)
    drafts[0] = { ...drafts[0]!, value: '13,4' }
    expect(resultsFromDrafts(drafts)).toEqual([
      { key: 'HGB', name: 'Hemoglobina', unit: 'g/dl', value: 13.4, refLow: 12, refHigh: 16 },
    ])
  })
})
