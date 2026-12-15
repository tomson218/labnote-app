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
		expect(hgb.getByText('In range')).toBeInTheDocument()
		expect(hgb.getByText('12 – 16')).toBeInTheDocument()

		const wbc = within(screen.getByTestId('result-WBC'))
		expect(wbc.getByText('High')).toHaveAttribute('data-flag', 'high')
		expect(wbc.getByText('11.2')).toHaveAttribute('value', '11.2')
		expect(wbc.getByText('12% above the norm')).toHaveAttribute('data-flag', 'high')
		expect(hgb.getByText('—')).toBeInTheDocument()
	})

	it('says how far a low value is below the norm', () => {
		render(<ResultsTable results={[{ ...results[0]!, value: 10.8 }]} />)
		expect(screen.getByText('10% below the norm')).toHaveAttribute('data-flag', 'low')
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
	})
})
