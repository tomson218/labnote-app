import { fireEvent, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { examinationId } from '@tests/setup/fixtures'
import { renderWithProviders } from '@tests/setup/render'
import { ExplanationPanel } from '@/features/explanation/components/explanation-panel'
import { ImportPanel } from '@/features/import/components/import-panel'

const { explainExamination } = vi.hoisted(() => ({ explainExamination: vi.fn() }))
vi.mock('@/features/explanation/server/explanation-functions', () => ({ explainExamination }))

describe('<ExplanationPanel />', () => {
	it('asks Claude in the page language and shows the answer', async () => {
		explainExamination.mockResolvedValueOnce({ explanation: 'Twoja glukoza jest lekko podwyższona.' })
		await renderWithProviders(<ExplanationPanel examinationId={examinationId} />, { language: 'pl' })
		fireEvent.click(screen.getByRole('button'))

		expect(await screen.findByText('Twoja glukoza jest lekko podwyższona.')).toBeInTheDocument()
		expect(explainExamination).toHaveBeenCalledWith({ data: { examinationId, language: 'pl' } })
		expect(screen.getByText(/^Wyjaśniono:/)).toBeInTheDocument()
		expect(screen.getByRole('button', { name: /Wyjaśnij ponownie/ })).toBeInTheDocument()
	})

	it('translates the error code from the server', async () => {
		explainExamination.mockRejectedValueOnce(new Error('explanationBusy'))
		await renderWithProviders(<ExplanationPanel examinationId={examinationId} />)
		fireEvent.click(screen.getByRole('button', { name: /Explain my results/ }))
		expect(await screen.findByRole('alert')).toHaveTextContent('The AI is busy right now.')
	})
})

describe('<ImportPanel />', () => {
	function renderPanel(
		reportText: string,
		errorMessage: string | null = null,
		readingProgress: number | null = null,
	) {
		const handlers = { onReportTextChange: vi.fn(), onFileChange: vi.fn(), onRead: vi.fn() }
		const view = renderWithProviders(
			<ImportPanel
				reportText={reportText}
				readingProgress={readingProgress}
				errorMessage={errorMessage}
				{...handlers}
			/>,
		)
		return { ...handlers, view }
	}

	it('reads only when there is text', async () => {
		const { view } = renderPanel('   ')
		await view
		expect(screen.getByRole('button', { name: /Read results/ })).toBeDisabled()
	})

	it('passes typed text, chosen files and the read click up', async () => {
		const { view, onReportTextChange, onFileChange, onRead } = renderPanel('Glukoza 98', 'No luck')
		await view
		fireEvent.change(screen.getByLabelText('Report text'), { target: { value: 'Glukoza 99' } })
		const file = new File(['Glukoza 98'], 'report.txt', { type: 'text/plain' })
		fireEvent.change(screen.getByLabelText('…or choose a file'), { target: { files: [file] } })
		fireEvent.click(screen.getByRole('button', { name: /Read results/ }))

		expect(onReportTextChange).toHaveBeenCalledWith('Glukoza 99')
		expect(onFileChange).toHaveBeenCalledWith(file)
		expect(onRead).toHaveBeenCalled()
		expect(screen.getByRole('alert')).toHaveTextContent('No luck')
	})

	it('shows how far a photo has been read and locks the controls meanwhile', async () => {
		const { view } = renderPanel('', null, 0.42)
		await view
		expect(await screen.findByRole('progressbar', { name: 'Reading the image… 42%' })).toHaveValue(42)
		expect(screen.getByLabelText('…or choose a file')).toBeDisabled()
		expect(screen.getByRole('button', { name: /Read results/ })).toBeDisabled()
	})
})
