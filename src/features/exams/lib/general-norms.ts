import type { ParameterDef, ResultValue } from '@prisma/client'

type CatalogueRange = Pick<ParameterDef, 'key' | 'refLow' | 'refHigh'>
type StoredRange = Pick<ResultValue, 'key' | 'refLow' | 'refHigh'>

/**
 * Keys of results whose norm is still the catalogue's typical adult norm rather than one typed from the lab's
 * report. Derived by comparison, so nothing extra is stored: a range equal to the catalogue's is the general one.
 */
export function generalNormKeys(results: StoredRange[], parameters: CatalogueRange[]) {
	const catalogue = new Map(parameters.map((parameter) => [parameter.key, parameter]))
	const isGeneral = ({ key, refLow, refHigh }: StoredRange) => {
		const parameter = catalogue.get(key)
		return parameter !== undefined && parameter.refLow === refLow && parameter.refHigh === refHigh
	}
	return new Set(results.filter(isGeneral).map(({ key }) => key))
}
