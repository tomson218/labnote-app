import { fireEvent, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { examinationWith, visitWith } from '@tests/setup/fixtures'
import { renderWithProviders } from '@tests/setup/render'
import { DeleteVisitButton } from '@/features/visits/components/delete-visit-button'
import { VisitForm } from '@/features/visits/components/visit-form'
import { VisitSection } from '@/features/visits/components/visit-section'

const { addVisit, editVisit, removeVisit } = vi.hoisted(() => ({
	addVisit: vi.fn(),
	editVisit: vi.fn(),
	removeVisit: vi.fn(),
}))
vi.mock('@/features/visits/server/visit-functions', () => ({ addVisit, editVisit, removeVisit }))

beforeEach(() => vi.spyOn(window, 'confirm').mockReturnValue(true))
afterEach(() => vi.restoreAllMocks())

describe('<VisitSection />', () => {
	it('lists each visit with its notes, linked examinations and actions', async () => {
		const visit = visitWith()
		const examination = examinationWith(98)
		await renderWithProviders(<VisitSection title="Upcoming" visits={[visit]} examinations={[examination]} />)

		const card = within(screen.getByTestId('visit-card'))
		expect(card.getByRole('heading', { name: 'dr Anna Lis' })).toBeInTheDocument()
		expect(card.getByText('Internist')).toBeInTheDocument()
		expect(card.getByText('Ask about the glucose.')).toBeInTheDocument()
		expect(card.getByRole('link', { name: /Fasting glucose/ })).toHaveAttribute(
			'href',
			`/results/${examination.id}`,
		)
		expect(card.getByRole('link', { name: /Edit/ })).toHaveAttribute('href', `/visits/${visit.id}`)
		expect(card.getByRole('link', { name: /Print for the doctor/ }).getAttribute('href')).toContain('/report?')
	})

	it('renders nothing without visits', async () => {
		await renderWithProviders(<VisitSection title="Past" visits={[]} examinations={[]} />)
		expect(screen.queryByRole('heading', { name: 'Past' })).not.toBeInTheDocument()
	})

	it('hides the optional parts of a bare visit', async () => {
		const visit = visitWith({ specialty: null, notes: null, examinationIds: [] })
		await renderWithProviders(<VisitSection title="Past" visits={[visit]} examinations={[]} />)
		expect(screen.queryByText('Examinations')).not.toBeInTheDocument()
	})
})

describe('<VisitForm />', () => {
	it('asks for the doctor before saving', async () => {
		await renderWithProviders(<VisitForm examinations={[]} doctors={[]} />)
		fireEvent.click(screen.getByRole('button', { name: 'Save visit' }))
		expect(await screen.findByRole('alert')).toHaveTextContent('Enter the doctor.')
		expect(screen.getByText('No examinations yet.')).toBeInTheDocument()
		expect(addVisit).not.toHaveBeenCalled()
	})

	it('creates a visit with the picked examinations and goes back to the list', async () => {
		addVisit.mockResolvedValueOnce({ id: 'new' })
		const examination = examinationWith(120)
		const { router } = await renderWithProviders(<VisitForm examinations={[examination]} doctors={[]} />)

		fireEvent.change(screen.getByLabelText('Doctor'), { target: { value: 'dr House' } })
		fireEvent.click(screen.getByRole('checkbox'))
		fireEvent.click(screen.getByRole('button', { name: 'Save visit' }))

		await vi.waitFor(() => expect(router.state.location.pathname).toBe('/visits'))
		expect(addVisit).toHaveBeenCalledWith({
			data: expect.objectContaining({ doctor: 'dr House', examinationIds: [examination.id] }),
		})
	})

	it('updates an existing visit', async () => {
		editVisit.mockResolvedValueOnce({})
		const visit = visitWith()
		const { router } = await renderWithProviders(<VisitForm examinations={[]} doctors={[]} visit={visit} />)

		expect(screen.getByLabelText('Doctor')).toHaveValue('dr Anna Lis')
		fireEvent.click(screen.getByRole('button', { name: 'Save visit' }))

		await vi.waitFor(() => expect(router.state.location.pathname).toBe('/visits'))
		expect(editVisit).toHaveBeenCalledWith({ data: expect.objectContaining({ id: visit.id }) })
	})

	it('suggests doctors from earlier visits and saves the picked type of doctor', async () => {
		addVisit.mockResolvedValueOnce({ id: 'new' })
		await renderWithProviders(<VisitForm examinations={[]} doctors={['dr Anna Lis', 'dr House']} />)

		const suggestions = document.querySelectorAll('#known-doctors option')
		expect([...suggestions].map((option) => option.getAttribute('value'))).toEqual(['dr Anna Lis', 'dr House'])
		expect(screen.getByLabelText('Doctor')).toHaveAttribute('list', 'known-doctors')

		fireEvent.change(screen.getByLabelText('Doctor'), { target: { value: 'dr Jan Kowalski' } })
		fireEvent.change(screen.getByLabelText('Type of doctor'), { target: { value: 'cardiologist' } })
		fireEvent.click(screen.getByRole('button', { name: 'Save visit' }))

		await vi.waitFor(() =>
			expect(addVisit).toHaveBeenCalledWith({
				data: expect.objectContaining({ doctor: 'dr Jan Kowalski', specialty: 'cardiologist' }),
			}),
		)
	})

	it('keeps a type of doctor typed before the select existed', async () => {
		await renderWithProviders(
			<VisitForm examinations={[]} doctors={[]} visit={visitWith({ specialty: 'alergolog' })} />,
		)
		expect(screen.getByLabelText('Type of doctor')).toHaveValue('alergolog')
	})

	it('says when the visit could not be saved', async () => {
		addVisit.mockRejectedValueOnce(new Error('down'))
		await renderWithProviders(<VisitForm examinations={[]} doctors={[]} />)
		fireEvent.change(screen.getByLabelText('Doctor'), { target: { value: 'dr House' } })
		fireEvent.click(screen.getByRole('button', { name: 'Save visit' }))
		expect(await screen.findByRole('alert')).toHaveTextContent('Could not save the visit.')
	})
})

describe('<DeleteVisitButton />', () => {
	it('deletes after confirmation', async () => {
		removeVisit.mockResolvedValueOnce({})
		await renderWithProviders(<DeleteVisitButton visitId="v1" />)
		fireEvent.click(screen.getByRole('button', { name: /Delete/ }))
		await vi.waitFor(() => expect(removeVisit).toHaveBeenCalledWith({ data: 'v1' }))
	})

	it('tells the page after a successful delete', async () => {
		removeVisit.mockResolvedValueOnce({})
		const onDeleted = vi.fn()
		await renderWithProviders(<DeleteVisitButton visitId="v1" onDeleted={onDeleted} />)
		fireEvent.click(screen.getByRole('button', { name: /Delete/ }))
		await vi.waitFor(() => expect(onDeleted).toHaveBeenCalledOnce())
	})

	it('does nothing when the user cancels', async () => {
		vi.spyOn(window, 'confirm').mockReturnValue(false)
		await renderWithProviders(<DeleteVisitButton visitId="v1" />)
		fireEvent.click(screen.getByRole('button', { name: /Delete/ }))
		expect(removeVisit).not.toHaveBeenCalled()
	})

	it('explains a failed delete', async () => {
		removeVisit.mockRejectedValueOnce(new Error('down'))
		await renderWithProviders(<DeleteVisitButton visitId="v1" />)
		fireEvent.click(screen.getByRole('button', { name: /Delete/ }))
		expect(await screen.findByRole('alert')).toHaveTextContent('Could not delete the visit.')
	})
})
