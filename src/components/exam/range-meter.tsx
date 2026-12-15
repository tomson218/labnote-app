import { meterBounds } from '@/features/exams/flags'
import type { RangeInput } from '@/features/exams/types'

/** Native HTML `<meter>`: green inside the reference range, amber/red outside. */
export function RangeMeter({ result }: { result: RangeInput }) {
  const bounds = meterBounds(result)
  if (!bounds) return null
  return <meter className="range-meter" value={result.value} {...bounds} />
}
