import { describe, expect, it } from 'vitest'
import { countOutOfRange, flagFor, formatRange, meterBounds } from '@/features/exams/flags'

describe('flagFor', () => {
  it.each([
    { value: 11, refLow: 12, refHigh: 16, expected: 'low' },
    { value: 12, refLow: 12, refHigh: 16, expected: 'normal' },
    { value: 16, refLow: 12, refHigh: 16, expected: 'normal' },
    { value: 16.1, refLow: 12, refHigh: 16, expected: 'high' },
    { value: 6, refLow: null, refHigh: 5, expected: 'high' },
    { value: 20, refLow: 30, refHigh: null, expected: 'low' },
    { value: 20, refLow: null, refHigh: null, expected: 'unknown' },
  ] as const)('$value in [$refLow, $refHigh] is $expected', ({ expected, ...result }) => {
    expect(flagFor(result)).toBe(expected)
  })
})

describe('countOutOfRange', () => {
  it('counts only low and high values', () => {
    const results = [
      { value: 1, refLow: 2, refHigh: 3 },
      { value: 2.5, refLow: 2, refHigh: 3 },
      { value: 9, refLow: null, refHigh: null },
      { value: 4, refLow: 2, refHigh: 3 },
    ]
    expect(countOutOfRange(results)).toBe(2)
  })
})

describe('formatRange', () => {
  it('formats every kind of range', () => {
    expect(formatRange({ refLow: 3.5, refHigh: 5 })).toBe('3.5 – 5')
    expect(formatRange({ refLow: null, refHigh: 5 })).toBe('≤ 5')
    expect(formatRange({ refLow: 30, refHigh: null })).toBe('≥ 30')
    expect(formatRange({ refLow: null, refHigh: null })).toBe('—')
  })
})

describe('meterBounds', () => {
  it('returns null without a reference range', () => {
    expect(meterBounds({ value: 1, refLow: null, refHigh: null })).toBeNull()
  })

  it('keeps the value inside min/max even when far out of range', () => {
    const bounds = meterBounds({ value: 100, refLow: 12, refHigh: 16 })
    expect(bounds).toMatchObject({ low: 12, high: 16, optimum: 14 })
    expect(bounds?.max).toBeGreaterThanOrEqual(100)
    expect(bounds?.min).toBeGreaterThanOrEqual(0)
  })
})
