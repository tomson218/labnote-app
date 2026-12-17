import type { ParameterDef, ResultValue } from '@prisma/client'
import type { ParameterLabel } from '@/features/exams/types/exam-types'

const NUMBER = String.raw`[-+]?\d+(?:[.,]\d+)?`

// value, optional unit, optional range: "12.0 - 16.0", "12,0–16,0", "< 5" or "> 30"
const VALUE_LINE = new RegExp(
	String.raw`(?<value>${NUMBER})\s*(?<unit>[^\s\d<>≤≥()-][^\s]*)?` +
		String.raw`(?:\s*\(?\s*(?:(?<low>${NUMBER})\s*[-–]\s*(?<high>${NUMBER})|[<≤]\s*(?<max>${NUMBER})|[>≥]\s*(?<min>${NUMBER}))\s*\)?)?`,
)

const LETTER_OR_DIGIT = /[\p{L}\d]/u

type LineMatch = { parameter: ParameterDef; rest: string }

type LabelMatch = { parameter: ParameterDef; label: string }

type ValueGroups = Partial<Record<'value' | 'unit' | 'low' | 'high' | 'min' | 'max', string>>

function toNumber(text?: string) {
	if (text === undefined) return null
	return Number(text.replace(',', '.'))
}

function normalize(text: string) {
	return text.toLocaleLowerCase('pl-PL').replace(/\s+/g, ' ').trim()
}

/** Longest labels first, so "MCHC" is tried before "MCH". */
function labelsOf({ name, key, aliases }: ParameterLabel) {
	return [name, key, ...aliases].map(normalize).toSorted((first, second) => second.length - first.length)
}

function startsWithLabel(line: string, label: string) {
	if (!line.startsWith(label)) return false
	const nextCharacter = line.charAt(label.length)
	return nextCharacter.length === 0 || !LETTER_OR_DIGIT.test(nextCharacter)
}

function findLabel(line: string, parameter: ParameterDef) {
	return labelsOf(parameter).find((label) => startsWithLabel(line, label))
}

function readGroups(text: string): ValueGroups {
	return VALUE_LINE.exec(text)?.groups ?? {}
}

function labelMatches(line: string, parameters: ParameterDef[]): LabelMatch[] {
	return parameters.flatMap((parameter) => {
		const label = findLabel(line, parameter)
		return label === undefined ? [] : [{ parameter, label }]
	})
}

/**
 * The longest label wins, so "neutrofile %" beats "neutrofile". When labels tie (a 5-diff report prints
 * "Neutrofile 3,48 tys/µl" and "Neutrofile 57,6 %"), the parameter whose unit the line uses wins.
 */
function bestMatch(line: string, matches: LabelMatch[]) {
	const longest = Math.max(...matches.map(({ label }) => label.length))
	const tied = matches.filter(({ label }) => label.length === longest)
	const lineUnit = readGroups(line.slice(longest)).unit
	return tied.find(({ parameter }) => normalize(parameter.unit) === lineUnit) ?? tied[0]
}

function matchLine(line: string, parameters: ParameterDef[]): LineMatch | undefined {
	const normalizedLine = normalize(line)
	const match = bestMatch(normalizedLine, labelMatches(normalizedLine, parameters))
	if (!match) return undefined
	return { parameter: match.parameter, rest: normalizedLine.slice(match.label.length) }
}

/** The range printed on the report wins over the catalogue default. */
function pickRange({ low, high, min, max }: ValueGroups, parameter: ParameterDef) {
	const printedLow = toNumber(low ?? min)
	const printedHigh = toNumber(high ?? max)
	const hasPrintedRange = printedLow !== null || printedHigh !== null
	if (hasPrintedRange) return { refLow: printedLow, refHigh: printedHigh }
	return { refLow: parameter.refLow, refHigh: parameter.refHigh }
}

function toResultValue({ parameter, rest }: LineMatch): ResultValue[] {
	const groups = readGroups(rest)
	const value = toNumber(groups.value)
	if (value === null || !Number.isFinite(value)) return []
	const { key, name, unit } = parameter
	return [{ key, name, value, unit: groups.unit ?? unit, ...pickRange(groups, parameter) }]
}

function isFirstWithKey({ key }: ResultValue, index: number, results: ResultValue[]) {
	return results.findIndex((result) => result.key === key) === index
}

/**
 * Reads text copied from a lab report, one parameter per line, for example
 * `Hemoglobina 13,5 g/dl 12,0 - 16,0`. Lines we do not recognise are ignored.
 */
export function parseLabText(text: string, parameters: ParameterDef[]) {
	return text
		.split(/\r?\n/)
		.map((line) => matchLine(line, parameters))
		.filter((match) => match !== undefined)
		.flatMap(toResultValue)
		.filter(isFirstWithKey)
}
