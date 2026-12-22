import { fireEvent, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { examinationId, examinationWith, glucoseExamType } from '@tests/setup/fixtures'
import { renderWithProviders } from '@tests/setup/render'
import { DeleteExaminationPanel } from '@/features/exams/components/delete-examination-panel'
import { ExamCategorySection } from '@/features/exams/components/exam-category-section'
import { ExaminationFacts } from '@/features/exams/components/examination-facts'
import { ExaminationForm } from '@/features/exams/components/examination-form'
import { ExaminationList } from '@/features/exams/components/examination-list'
import { OverviewStats } from '@/features/exams/components/overview-stats'

const { addExamination, editExamination, removeExamination } = vi.hoisted(() => ({
	addExamination: vi.fn(),
	editExamination: vi.fn(),
	removeExamination: vi.fn(),
}))
vi.mock('@/features/exams/server/examination-functions', () => ({ addExamination, editExamination, removeExamination }))

afterEach(() => vi.restoreAllMocks())

describe('<ExaminationList />', () => {
	it('links every examination and counts values out of range', async () => {
		const inRange = examinationWith(80, { id: '1'.repeat(24), lab: null })
		const high = examinationWith(140, { id: '2'.repeat(24) })
		await renderWithProviders(<ExaminationList examinations={[inRange, high]} />)

		const [first, second] = within(screen.getByRole('list', { name: 'Examinations' })).getAllByRole('link')
		expect(first).toHaveAttribute('href', `/results/${inRange.id}`)
		expect(first).toHaveTextContent('1 in range')
		expect(second).toHaveTextContent('1 outside the norm')
		expect(second).toHaveTextContent('Diagnostyka')
	})
})

describe('<OverviewStats />', () => {
	it('sums examinations, values out of range and kinds of tests', async () => {
		await renderWithProviders(<OverviewStats examinations={[examinationWith(140), examinationWith(80)]} />)
		expect(screen.getByText('Examinations').previousElementSibling).toHaveTextContent('2')
		expect(screen.getByText('Values outside the norm').previousElementSibling).toHaveTextContent('1')
		expect(screen.getByText('Kinds of tests').previousElementSibling).toHaveTextContent('1')
	})
})

describe('<ExamCategorySection />', () => {
	it('shows each test with its reference ranges and a link to add a result', async () => {
		await renderWithProviders(<ExamCategorySection category="Biochemia" examTypes={[glucoseExamType]} />)
		expect(screen.getByText('70 – 99 mg/dl')).toBeInTheDocument()
		expect(screen.getByRole('link', { name: 'Add result' })).toHaveAttribute(
			'href',
			`/results/new?type=${glucoseExamType.id}`,
		)
	})
})

describe('<ExaminationFacts />', () => {
	it('leads with the date and leaves out an unknown lab', async () => {
		await renderWithProviders(<ExaminationFacts examination={examinationWith(80, { lab: null, source: 'TEXT' })} />)
		const facts = screen.getByLabelText('About this examination')
		expect(within(facts).getAllByRole('definition')[0]).toHaveTextContent('2 Mar 2026')
		expect(within(facts).queryByText('Laboratory')).not.toBeInTheDocument()
	})
})

describe('<ExaminationForm />', () => {
	it('asks to choose an examination first', async () => {
		await renderWithProviders(<ExaminationForm examTypes={[glucoseExamType]} source="MANUAL" />)
		fireEvent.click(screen.getByRole('button', { name: 'Save examination' }))
		expect(await screen.findByRole('alert')).toHaveTextContent('Choose an examination first.')
	})

	it('needs at least one value', async () => {
		await renderWithProviders(<ExaminationForm examTypes={[glucoseExamType]} source="MANUAL" />)
		fireEvent.change(screen.getByLabelText('Examination'), { target: { value: glucoseExamType.id } })
		fireEvent.click(screen.getByRole('button', { name: 'Save examination' }))
		expect(await screen.findByRole('alert')).toHaveTextContent('Enter at least one result.')
	})

	it('accepts only numbers in the value and range fields', async () => {
		await renderWithProviders(
			<ExaminationForm examTypes={[glucoseExamType]} source="MANUAL" defaultExamTypeId={glucoseExamType.id} />,
		)
		const value = screen.getByLabelText('Glucose')
		const highLimit = screen.getByLabelText('Glucose reference high')

		fireEvent.change(value, { target: { value: 'abc9x8,5,1' } })
		fireEvent.change(highLimit, { target: { value: 'sto' } })

		expect(value).toHaveValue('98,51')
		expect(highLimit).toHaveValue('')
	})

	it('saves the typed values and opens the new examination', async () => {
		addExamination.mockResolvedValueOnce({ id: examinationId })
		const { router } = await renderWithProviders(
			<ExaminationForm examTypes={[glucoseExamType]} source="MANUAL" defaultExamTypeId={glucoseExamType.id} />,
		)

		fireEvent.change(screen.getByLabelText('Glucose'), { target: { value: '104,5' } })
		fireEvent.change(screen.getByLabelText('Glucose reference high'), { target: { value: '100' } })
		fireEvent.click(screen.getByRole('button', { name: 'Save examination' }))

		await vi.waitFor(() => expect(router.state.location.pathname).toBe(`/results/${examinationId}`))
		expect(addExamination).toHaveBeenCalledWith({
			data: expect.objectContaining({
				results: [expect.objectContaining({ key: 'GLU', value: 104.5, refLow: 70, refHigh: 100 })],
			}),
		})
	})

	it('keeps imported values and says when saving failed', async () => {
		addExamination.mockRejectedValueOnce(new Error('down'))
		const known = examinationWith(91).results
		await renderWithProviders(
			<ExaminationForm
				examTypes={[glucoseExamType]}
				source="TEXT"
				defaultExamTypeId={glucoseExamType.id}
				knownResults={known}
			/>,
		)
		expect(screen.getByLabelText('Glucose')).toHaveValue('91')
		fireEvent.change(screen.getByLabelText('Glucose reference low'), { target: { value: '60' } })
		fireEvent.click(screen.getByRole('button', { name: 'Save examination' }))
		expect(await screen.findByRole('alert')).toHaveTextContent('Could not save the examination.')
	})
})

describe('<ExaminationForm /> editing', () => {
	const saved = {
		id: examinationId,
		examTypeId: glucoseExamType.id,
		takenAt: new Date('2026-03-02T00:00:00Z'),
		lab: 'Diagnostyka',
		notes: null,
		source: 'TEXT' as const,
		results: [
			{ key: 'GLU', name: 'Glukoza', unit: 'mg/dl', value: 104, refLow: 70, refHigh: 99 },
			{ key: 'OLD', name: 'Retired parameter', unit: 'U/l', value: 7, refLow: null, refHigh: null },
		],
	}

	it('starts from the saved values, keeping rows the catalogue no longer lists', async () => {
		await renderWithProviders(<ExaminationForm examTypes={[glucoseExamType]} source="TEXT" examination={saved} />)
		expect(screen.getByLabelText('Examination')).toHaveValue(glucoseExamType.id)
		expect(screen.getByLabelText('Date taken')).toHaveValue('2026-03-02')
		expect(screen.getByLabelText('Laboratory')).toHaveValue('Diagnostyka')
		expect(screen.getByLabelText('Glucose')).toHaveValue('104')
		expect(screen.getByLabelText('Retired parameter')).toHaveValue('7')
	})

	it('updates the examination and opens it again', async () => {
		editExamination.mockResolvedValueOnce({ id: examinationId })
		const { router } = await renderWithProviders(
			<ExaminationForm examTypes={[glucoseExamType]} source="TEXT" examination={saved} />,
		)

		fireEvent.change(screen.getByLabelText('Glucose'), { target: { value: '96' } })
		fireEvent.click(screen.getByRole('button', { name: 'Save examination' }))

		await vi.waitFor(() => expect(router.state.location.pathname).toBe(`/results/${examinationId}`))
		expect(addExamination).not.toHaveBeenCalled()
		expect(editExamination).toHaveBeenCalledWith({
			data: {
				id: examinationId,
				examination: expect.objectContaining({
					source: 'TEXT',
					results: [
						expect.objectContaining({ key: 'GLU', value: 96 }),
						expect.objectContaining({ key: 'OLD', value: 7 }),
					],
				}),
			},
		})
	})

	it('says when the update failed', async () => {
		editExamination.mockRejectedValueOnce(new Error('down'))
		await renderWithProviders(<ExaminationForm examTypes={[glucoseExamType]} source="TEXT" examination={saved} />)
		fireEvent.click(screen.getByRole('button', { name: 'Save examination' }))
		expect(await screen.findByRole('alert')).toHaveTextContent('Could not save the examination.')
	})
})

describe('<DeleteExaminationPanel />', () => {
	it('asks inline before deleting and tells the page', async () => {
		removeExamination.mockResolvedValueOnce({})
		const onDeleted = vi.fn()
		await renderWithProviders(<DeleteExaminationPanel examinationId={examinationId} onDeleted={onDeleted} />)
		fireEvent.click(screen.getByRole('button', { name: 'Delete examination…' }))
		expect(screen.getByRole('button', { name: 'Keep it' })).toHaveFocus()
		fireEvent.click(screen.getByRole('button', { name: 'Yes, delete it' }))
		await vi.waitFor(() => expect(onDeleted).toHaveBeenCalledOnce())
		expect(removeExamination).toHaveBeenCalledWith({ data: examinationId })
	})

	it('keeps the examination on Keep it, and explains a failure', async () => {
		removeExamination.mockRejectedValueOnce(new Error('down'))
		const onDeleted = vi.fn()
		await renderWithProviders(<DeleteExaminationPanel examinationId={examinationId} onDeleted={onDeleted} />)

		fireEvent.click(screen.getByRole('button', { name: 'Delete examination…' }))
		fireEvent.click(screen.getByRole('button', { name: 'Keep it' }))
		expect(removeExamination).not.toHaveBeenCalled()
		expect(screen.queryByRole('button', { name: 'Yes, delete it' })).not.toBeInTheDocument()
		expect(screen.getByRole('button', { name: 'Delete examination…' })).toHaveFocus()

		fireEvent.click(screen.getByRole('button', { name: 'Delete examination…' }))
		fireEvent.click(screen.getByRole('button', { name: 'Yes, delete it' }))
		expect(await screen.findByRole('alert')).toHaveTextContent(
			'Could not delete the examination. Check your connection and try again.',
		)
		expect(onDeleted).not.toHaveBeenCalled()
	})
})
