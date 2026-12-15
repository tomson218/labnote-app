import type { ParameterDef, ResultValue } from '@prisma/client'
import { parseDecimal } from '@/lib/format'

type NumericField = 'value' | 'refLow' | 'refHigh'

/** Form row: a ResultValue whose numeric fields are still raw input strings. */
export type ResultDraft = Omit<ResultValue, NumericField> & Record<NumericField, string>

const asText = (value: number | null) => (value === null ? '' : String(value))

export const draftsFromParameters = (parameters: ParameterDef[]): ResultDraft[] =>
  parameters.map(({ key, name, unit, refLow, refHigh }) => ({
    key,
    name,
    unit,
    value: '',
    refLow: asText(refLow),
    refHigh: asText(refHigh),
  }))

/** Catalogue rows, filled with any values already known (e.g. parsed from an imported file). */
export function draftsWithResults(
  parameters: ParameterDef[],
  results: ResultValue[],
): ResultDraft[] {
  const byKey = new Map(results.map((result) => [result.key, result]))
  return draftsFromParameters(parameters).map((draft) => {
    const result = byKey.get(draft.key)
    if (!result) return draft
    return {
      ...draft,
      unit: result.unit,
      value: asText(result.value),
      refLow: asText(result.refLow),
      refHigh: asText(result.refHigh),
    }
  })
}

/** Rows without a numeric value are skipped — not every parameter has to be filled in. */
export function resultsFromDrafts(drafts: ResultDraft[]): ResultValue[] {
  return drafts.flatMap(({ value, refLow, refHigh, ...rest }) => {
    const parsed = parseDecimal(value)
    if (parsed === null) return []
    return [
      { ...rest, value: parsed, refLow: parseDecimal(refLow), refHigh: parseDecimal(refHigh) },
    ]
  })
}
