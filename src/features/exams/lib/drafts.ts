import type { ParameterDef, ResultValue } from '@prisma/client'
import { parseDecimal } from '@/shared/lib/format'

type NumericField = 'value' | 'refLow' | 'refHigh'

/** A form row: a ResultValue whose numbers are still the raw text typed by the user. */
export type ResultDraft = Omit<ResultValue, NumericField> & Record<NumericField, string>

function numberToText(value: number | null) {
	if (value === null) return ''
	return String(value)
}

function parameterToDraft({ key, name, unit, refLow, refHigh }: ParameterDef): ResultDraft {
	return { key, name, unit, value: '', refLow: numberToText(refLow), refHigh: numberToText(refHigh) }
}

function resultToDraft({ key, name, unit, value, refLow, refHigh }: ResultValue): ResultDraft {
	return {
		key,
		name,
		unit,
		value: numberToText(value),
		refLow: numberToText(refLow),
		refHigh: numberToText(refHigh),
	}
}

export function draftsFromParameters(parameters: ParameterDef[]) {
	return parameters.map(parameterToDraft)
}

/** Catalogue rows, filled in with values we already know (for example parsed from a file). */
export function draftsWithResults(parameters: ParameterDef[], results: ResultValue[]) {
	return draftsFromParameters(parameters).map((draft) => {
		const knownResult = results.find(({ key }) => key === draft.key)
		if (!knownResult) return draft
		return resultToDraft(knownResult)
	})
}

/** A saved examination's rows: the catalogue rows plus any stored value the catalogue no longer lists. */
export function draftsForEditing(parameters: ParameterDef[], results: ResultValue[]) {
	const isInCatalog = ({ key }: ResultValue) => parameters.some((parameter) => parameter.key === key)
	const extraDrafts = results.filter((result) => !isInCatalog(result)).map(resultToDraft)
	return [...draftsWithResults(parameters, results), ...extraDrafts]
}

function draftToResult({ value, refLow, refHigh, ...rest }: ResultDraft): ResultValue[] {
	const parsedValue = parseDecimal(value)
	if (parsedValue === null) return []
	return [{ ...rest, value: parsedValue, refLow: parseDecimal(refLow), refHigh: parseDecimal(refHigh) }]
}

/** Rows without a number are skipped, because not every parameter has to be filled in. */
export function resultsFromDrafts(drafts: ResultDraft[]) {
	return drafts.flatMap(draftToResult)
}
