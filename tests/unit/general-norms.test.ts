import { describe, expect, it } from 'vitest'
import { generalNormKeys } from '@/features/exams/lib/general-norms'

const catalogue = [
	{ key: 'HGB', refLow: 12, refHigh: 16 },
	{ key: 'CRP', refLow: null, refHigh: 5 },
]

describe('generalNormKeys', () => {
	it('finds results whose norm is still the catalogue one', () => {
		const results = [
			{ key: 'HGB', refLow: 12, refHigh: 16 },
			{ key: 'CRP', refLow: null, refHigh: 10 },
			{ key: 'CUSTOM', refLow: 1, refHigh: 2 },
		]
		expect(generalNormKeys(results, catalogue)).toEqual(new Set(['HGB']))
	})
})
