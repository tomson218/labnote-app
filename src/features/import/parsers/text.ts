import type { ParameterDef, ResultValue } from '@prisma/client'
import type { ExamTypeWithParameters } from '@/features/exams/types'

const NUMBER = String.raw`[-+]?\d+(?:[.,]\d+)?`
// value, optional unit, optional range "12.0 - 16.0" / "12,0–16,0" / "< 5" / "> 30"
const VALUE_LINE = new RegExp(
  String.raw`(?<value>${NUMBER})\s*(?<unit>[^\s\d<>≤≥()-][^\s]*)?` +
    String.raw`(?:\s*\(?\s*(?:(?<low>${NUMBER})\s*[-–]\s*(?<high>${NUMBER})|[<≤]\s*(?<max>${NUMBER})|[>≥]\s*(?<min>${NUMBER}))\s*\)?)?`,
)

const toNumber = (raw: string | undefined) =>
  raw === undefined ? null : Number(raw.replace(',', '.'))

const normalize = (text: string) => text.toLocaleLowerCase('pl-PL').replace(/\s+/g, ' ').trim()

const labelsOf = (parameter: ParameterDef) =>
  [parameter.name, parameter.key, ...parameter.aliases]
    .map(normalize)
    .sort((a, b) => b.length - a.length)

/** Finds the parameter whose name/alias opens the line; returns it with the rest of the line. */
function matchParameter(line: string, parameters: ParameterDef[]) {
  const normalized = normalize(line)
  for (const parameter of parameters) {
    const label = labelsOf(parameter).find((candidate) => {
      if (!normalized.startsWith(candidate)) return false
      const next = normalized.charAt(candidate.length)
      return next === '' || !/[\p{L}\d]/u.test(next)
    })
    if (label) return { parameter, rest: normalized.slice(label.length) }
  }
  return null
}

/**
 * Parses free text copied from a lab report (one parameter per line), e.g.
 * `Hemoglobina 13,5 g/dl 12,0 - 16,0`. Unknown lines are ignored; the range printed
 * on the report wins over the catalogue default.
 */
export function parseLabText(text: string, parameters: ParameterDef[]): ResultValue[] {
  const results = new Map<string, ResultValue>()

  for (const line of text.split(/\r?\n/)) {
    const matched = matchParameter(line, parameters)
    if (!matched) continue

    const groups = VALUE_LINE.exec(matched.rest)?.groups
    const value = toNumber(groups?.value)
    if (value === null || !Number.isFinite(value) || results.has(matched.parameter.key)) continue

    const { key, name, unit, refLow, refHigh } = matched.parameter
    const printedLow = toNumber(groups?.low ?? groups?.min)
    const printedHigh = toNumber(groups?.high ?? groups?.max)
    const hasPrintedRange = printedLow !== null || printedHigh !== null

    results.set(key, {
      key,
      name,
      value,
      unit: groups?.unit ?? unit,
      refLow: hasPrintedRange ? printedLow : refLow,
      refHigh: hasPrintedRange ? printedHigh : refHigh,
    })
  }

  return [...results.values()]
}

/** Picks the catalogue exam type that recognises the most parameters in the text. */
export function detectExamType<T extends ExamTypeWithParameters>(text: string, examTypes: T[]) {
  let best: { examType: T; results: ResultValue[] } | null = null
  for (const examType of examTypes) {
    const results = parseLabText(text, examType.parameters)
    if (results.length > (best?.results.length ?? 0)) best = { examType, results }
  }
  return best
}
