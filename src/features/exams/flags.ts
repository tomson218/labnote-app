import type { RangeInput, ResultFlag } from './types'

export function flagFor({ value, refLow, refHigh }: RangeInput): ResultFlag {
  if (refLow === null && refHigh === null) return 'unknown'
  if (refLow !== null && value < refLow) return 'low'
  if (refHigh !== null && value > refHigh) return 'high'
  return 'normal'
}

const isOutOfRange = (result: RangeInput) => {
  const flag = flagFor(result)
  return flag === 'low' || flag === 'high'
}

export const countOutOfRange = (results: RangeInput[]) => results.filter(isOutOfRange).length

/**
 * Bounds for an HTML `<meter>`: the reference range sits in the middle third,
 * so values outside it are still visible. Null when there is no range at all.
 */
export function meterBounds({ value, refLow, refHigh }: RangeInput) {
  if (refLow === null && refHigh === null) return null
  const low = refLow ?? 0
  const high = refHigh ?? Math.max(low * 2, value)
  const span = high - low || Math.abs(high) || 1
  return {
    min: Math.min(Math.max(low - span, 0), value),
    max: Math.max(high + span, value),
    low,
    high,
    optimum: (low + high) / 2,
  }
}

/** "3.5 – 5.0", "≤ 5.2", "≥ 30" or "—" */
export function formatRange({ refLow, refHigh }: Omit<RangeInput, 'value'>): string {
  if (refLow !== null && refHigh !== null) return `${refLow} – ${refHigh}`
  if (refHigh !== null) return `≤ ${refHigh}`
  if (refLow !== null) return `≥ ${refLow}`
  return '—'
}
