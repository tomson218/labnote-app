import { describe, expect, it } from 'vitest'
import { findImporter } from '@/features/import/parsers'
import { parseDecimal } from '@/lib/format'

describe('findImporter', () => {
  it('reads text files', async () => {
    const file = new File(['HGB 13'], 'wyniki.txt', { type: 'text/plain' })
    const importer = findImporter(file)
    expect(importer?.source).toBe('TEXT')
    await expect(importer?.extractText(file)).resolves.toBe('HGB 13')
  })

  it('recognises photos but reports OCR as not available yet', async () => {
    const file = new File([new Uint8Array([1])], 'scan.jpg', { type: 'image/jpeg' })
    const importer = findImporter(file)
    expect(importer?.source).toBe('IMAGE')
    await expect(importer?.extractText(file)).rejects.toThrow(/not available yet/)
  })

  it('returns null for unsupported files', () => {
    expect(findImporter({ name: 'report.docx', type: 'application/msword' })).toBeNull()
  })
})

describe('parseDecimal', () => {
  it.each([
    ['13,4', 13.4],
    [' 7 ', 7],
    ['', null],
    ['abc', null],
  ])('%s → %s', (raw, expected) => {
    expect(parseDecimal(raw)).toBe(expected)
  })
})
