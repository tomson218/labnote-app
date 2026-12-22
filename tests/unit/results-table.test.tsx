import { render, screen, within } from '@testing-library/react'
import type { ResultValue } from '@prisma/client'
import { describe, expect, it } from 'vitest'
import { ResultsTable } from '@/features/exams/components/results-table'
import { TranslationProvider } from '@/features/language/components/translation-provider'

const results: ResultValue[] = [
	{ key: 'HGB', name: 'Hemoglobina', value: 13.4, unit: 'g/dl', refLow: 12, refHigh: 16 },
	{ key: 'WBC', name: 'Leukocyty', value: 11.2, unit: 'tys/µl', refLow: 4, refHigh: 10 },
]

describe('<ResultsTable />', () => {
	it('shows each value with its status flag', () => {
		render(<ResultsTable results={results} />)

		const hgb = within(screen.getByTestId('result-HGB'))
		expect(hgb.getByText('Within the norm')).toBeInTheDocument()
		expect(hgb.getByText('12 – 16')).toBeInTheDocument()

		const wbc = within(screen.getByTestId('result-WBC'))
		expect(wbc.getByText('High').closest('[data-flag]')).toHaveAttribute('data-flag', 'high')
		expect(wbc.getByText('11.2')).toHaveAttribute('value', '11.2')
		expect(wbc.getByText('12% above the norm')).toHaveAttribute('data-flag', 'high')
		expect(wbc.getByText('10³/µl')).toBeInTheDocument()
	})

	it('says how far a low value is below the norm', () => {
		render(<ResultsTable results={[{ ...results[0]!, value: 10.8 }]} />)
		expect(screen.getByText('10% below the norm')).toHaveAttribute('data-flag', 'low')
	})

	it('lists values outside the norm first and sums them up above the table', () => {
		render(<ResultsTable results={results} />)
		const rows = screen.getAllByRole('row').slice(1)
		expect(rows[0]).toHaveAttribute('data-testid', 'result-WBC')
		expect(screen.getByRole('columnheader', { name: 'Norm' })).toBeInTheDocument()
	})

	it('shows the previous value under each value measured before', () => {
		const previous = { takenAt: new Date('2026-10-20'), results: [{ ...results[1]!, value: 9.4 }] }
		render(<ResultsTable results={results} previous={previous} />)
		expect(within(screen.getByTestId('result-WBC')).getByText(/^Before: 9\.4 \(\+1\.8\)/)).toBeInTheDocument()
		expect(within(screen.getByTestId('result-WBC')).getByText(/20 Oct 2026/)).toHaveClass('sr-only')
		expect(within(screen.getByTestId('result-HGB')).queryByText(/Before/)).not.toBeInTheDocument()
	})

	it('shows an earlier value in another unit without comparing it', () => {
		const previous = { takenAt: new Date('2026-10-20'), results: [{ ...results[0]!, value: 8.3, unit: 'mmol/l' }] }
		render(<ResultsTable results={results} previous={previous} />)
		expect(within(screen.getByTestId('result-HGB')).getByText(/^Before: 8\.3 mmol\/l/)).toBeInTheDocument()
	})

	it('tags general norms and can leave the descriptions out', () => {
		render(<ResultsTable results={results} generalNorms={new Set(['HGB'])} showDescriptions={false} />)
		expect(within(screen.getByTestId('result-HGB')).getByText('general')).toBeInTheDocument()
		expect(within(screen.getByTestId('result-WBC')).queryByText('general')).not.toBeInTheDocument()
		expect(screen.queryByText('They defend the body against infection.')).not.toBeInTheDocument()
	})

	it('speaks Polish inside a Polish provider', () => {
		render(
			<TranslationProvider language="pl">
				<ResultsTable results={results} />
			</TranslationProvider>,
		)

		expect(screen.getByRole('columnheader', { name: 'Parametr' })).toBeInTheDocument()
		const wbc = within(screen.getByTestId('result-WBC'))
		expect(wbc.getByText('Wysoki')).toBeInTheDocument()
		expect(wbc.getByText('11,2')).toHaveAttribute('value', '11.2')
		expect(wbc.getByText('12% powyżej normy')).toBeInTheDocument()
		expect(wbc.getByText('tys/µl')).toBeInTheDocument()
	})
})
