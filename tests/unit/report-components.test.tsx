import { fireEvent, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { examinationWith, visitWith } from '@tests/setup/fixtures'
import { renderWithProviders } from '@tests/setup/render'
import { PrintButton } from '@/features/report/components/print-button'
import { ReportPicker } from '@/features/report/components/report-picker'
import { ReportSheet } from '@/features/report/components/report-sheet'

const olderGlucose = examinationWith(92, { id: 'd'.repeat(24), takenAt: new Date('2025-09-01T08:00:00Z') })
const newerGlucose = examinationWith(115)

describe('<ReportSheet />', () => {
	it('prints the patient, the visit notes and every picked examination', async () => {
		await renderWithProviders(
			<ReportSheet
				patientName="Ola"
				examinations={[examinationWith(120)]}
				visit={visitWith()}
				generatedAt={new Date('2026-04-01')}
			/>,
		)
		const sheet = screen.getByRole('article', { name: 'Laboratory results' })
		expect(sheet).toHaveTextContent('Ola')
		expect(sheet).toHaveTextContent('Notes for the doctor')
		expect(sheet).toHaveTextContent('Diagnostyka')
		expect(screen.getByTestId('result-GLU')).toHaveTextContent('High')
	})

	it('leaves out the visit and the lab when there are none', async () => {
		await renderWithProviders(
			<ReportSheet
				patientName="Ola"
				examinations={[examinationWith(80, { lab: null })]}
				visit={null}
				generatedAt={new Date()}
			/>,
		)
		expect(screen.queryByText('Visit')).not.toBeInTheDocument()
		expect(screen.queryByText(/Diagnostyka/)).not.toBeInTheDocument()
	})

	it('compares examinations of the same kind side by side, oldest first', async () => {
		await renderWithProviders(
			<ReportSheet
				patientName="Ola"
				examinations={[newerGlucose, olderGlucose]}
				visit={null}
				generatedAt={new Date()}
			/>,
		)
		const comparison = within(screen.getByTestId('comparison-GLU'))
		expect(comparison.getByText('Changes over time')).toBeInTheDocument()
		const dates = comparison.getAllByRole('columnheader').map((header) => header.textContent)
		expect(dates).toEqual(['Parameter', '1 Sept 2025', '2 Mar 2026', 'Change'])

		const row = within(comparison.getByTestId('comparison-row-GLU'))
		expect(row.getByText('92')).toHaveAttribute('data-flag', 'normal')
		expect(row.getByText('115')).toHaveAttribute('data-flag', 'high')
		expect(row.getByText(/\+23 mg\/dl \(\+25%\)/)).toBeInTheDocument()
	})

	it('has no comparison for a single examination', async () => {
		await renderWithProviders(
			<ReportSheet patientName="Ola" examinations={[newerGlucose]} visit={null} generatedAt={new Date()} />,
		)
		expect(screen.queryByText('Changes over time')).not.toBeInTheDocument()
	})
})

describe('<ReportPicker />', () => {
	it('puts the picked examinations and visit into the address', async () => {
		const examination = examinationWith(120)
		const visit = visitWith({ notes: null, specialty: null })
		const { router } = await renderWithProviders(
			<ReportPicker examinations={[examination]} visits={[visit]} search={{ ids: [], visit: undefined }} />,
		)

		fireEvent.click(screen.getByRole('checkbox'))
		fireEvent.change(screen.getByLabelText('Doctor visit (optional)'), { target: { value: visit.id } })
		fireEvent.click(screen.getByRole('button', { name: 'Show report' }))

		await vi.waitFor(() => expect(router.state.location.pathname).toBe('/report'))
		expect(router.state.location.search).toEqual({ ids: [examination.id], visit: visit.id })
	})
})

describe('<ReportPicker /> compare over time', () => {
	it('picks every result of the chosen examination', async () => {
		const { router } = await renderWithProviders(
			<ReportPicker examinations={[newerGlucose, olderGlucose]} visits={[]} search={{}} />,
		)
		const pickAll = screen.getByRole('button', { name: /Pick all/ })
		expect(pickAll).toBeDisabled()

		fireEvent.change(screen.getByLabelText('Compare one examination over time'), {
			target: { value: newerGlucose.examType.id },
		})
		fireEvent.click(pickAll)
		fireEvent.click(screen.getByRole('button', { name: 'Show report' }))

		await vi.waitFor(() =>
			expect(router.state.location.search).toEqual({ ids: [newerGlucose.id, olderGlucose.id] }),
		)
	})

	it('is not offered without two results of a kind', async () => {
		await renderWithProviders(<ReportPicker examinations={[newerGlucose]} visits={[]} search={{}} />)
		expect(screen.queryByLabelText('Compare one examination over time')).not.toBeInTheDocument()
	})
})

describe('<PrintButton />', () => {
	it('opens the print dialog', async () => {
		const print = vi.spyOn(window, 'print').mockImplementation(() => {})
		await renderWithProviders(<PrintButton />)
		fireEvent.click(screen.getByRole('button', { name: /Print/ }))
		expect(print).toHaveBeenCalled()
	})
})
