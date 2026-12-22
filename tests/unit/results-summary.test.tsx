import { render, screen } from '@testing-library/react'
import type { ResultValue } from '@prisma/client'
import { describe, expect, it } from 'vitest'
import { ResultsSummary } from '@/features/exams/components/results-summary'
import { TranslationProvider } from '@/features/language/components/translation-provider'

const hemoglobin: ResultValue = { key: 'HGB', name: 'Hemoglobina', value: 13.4, unit: 'g/dl', refLow: 12, refHigh: 16 }
const whiteCells: ResultValue = { key: 'WBC', name: 'Leukocyty', value: 11.2, unit: 'tys/µl', refLow: 4, refHigh: 10 }
const noNorm: ResultValue = { key: 'CUSTOM', name: 'Własny', value: 1, unit: '', refLow: null, refHigh: null }

describe('<ResultsSummary />', () => {
	it('names the values outside the norm, counting only values that have one', () => {
		render(<ResultsSummary results={[hemoglobin, whiteCells, noNorm]} />)
		expect(
			screen.getByText(/^1 of 2 values is outside the norm: White blood cells \(12% above the norm\)\.$/),
		).toBeInTheDocument()
	})

	it('says when every value is within its norm', () => {
		render(<ResultsSummary results={[hemoglobin]} />)
		expect(screen.getByText('All values with a norm are within it.')).toBeInTheDocument()
	})

	it('says nothing when no value has a norm', () => {
		const { container } = render(<ResultsSummary results={[noNorm]} />)
		expect(container).toBeEmptyDOMElement()
	})

	it('uses Polish plurals', () => {
		render(
			<TranslationProvider language="pl">
				<ResultsSummary results={[whiteCells, { ...whiteCells, key: 'RBC', name: 'Erytrocyty' }]} />
			</TranslationProvider>,
		)
		expect(screen.getByText(/^2 z 2 wyników są poza normą:/)).toBeInTheDocument()
	})
})
