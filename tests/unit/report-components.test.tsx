import { fireEvent, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { examinationWith, visitWith } from '@tests/setup/fixtures'
import { renderWithProviders } from '@tests/setup/render'
import { PrintButton } from '@/features/report/components/print-button'
import { ReportPicker } from '@/features/report/components/report-picker'
import { ReportSheet } from '@/features/report/components/report-sheet'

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

describe('<PrintButton />', () => {
	it('opens the print dialog', async () => {
		const print = vi.spyOn(window, 'print').mockImplementation(() => {})
		await renderWithProviders(<PrintButton />)
		fireEvent.click(screen.getByRole('button', { name: /Print/ }))
		expect(print).toHaveBeenCalled()
	})
})
