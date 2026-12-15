import { render, screen, within } from '@testing-library/react'
import type { ResultValue } from '@prisma/client'
import { describe, expect, it } from 'vitest'
import { ResultsTable } from '@/features/exams/components/results-table'
import { I18nProvider } from '@/features/i18n/components/i18n-provider'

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
	})

	it('speaks Polish inside a Polish provider', () => {
		render(
			<I18nProvider locale="pl">
				<ResultsTable results={results} />
			</I18nProvider>,
		)

		expect(screen.getByRole('columnheader', { name: 'Parametr' })).toBeInTheDocument()
		const wbc = within(screen.getByTestId('result-WBC'))
		expect(wbc.getByText('Wysoki')).toBeInTheDocument()
		expect(wbc.getByText('11,2')).toHaveAttribute('value', '11.2')
	})
})
