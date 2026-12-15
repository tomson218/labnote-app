import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ResultsTable } from '@/components/exam/results-table'

describe('<ResultsTable />', () => {
  it('shows each value with its status flag', () => {
    render(
      <ResultsTable
        results={[
          { key: 'HGB', name: 'Hemoglobina', value: 13.4, unit: 'g/dl', refLow: 12, refHigh: 16 },
          { key: 'WBC', name: 'Leukocyty', value: 11.2, unit: 'tys/µl', refLow: 4, refHigh: 10 },
        ]}
      />,
    )

    const hgb = within(screen.getByTestId('result-HGB'))
    expect(hgb.getByText('In range')).toBeInTheDocument()
    expect(hgb.getByText('12 – 16')).toBeInTheDocument()

    const wbc = within(screen.getByTestId('result-WBC'))
    expect(wbc.getByText('High')).toHaveAttribute('data-flag', 'high')
    expect(wbc.getByText('11,2')).toHaveAttribute('value', '11.2')
  })
})
