import { fireEvent, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { examinationId, glucoseExamType } from '@tests/setup/fixtures'
import { renderWithProviders } from '@tests/setup/render'
import { AttachmentGallery } from '@/features/attachments/components/attachment-gallery'
import { KeepPhotoCheckbox } from '@/features/attachments/components/keep-photo-checkbox'
import { MAX_ATTACHMENT_BYTES } from '@/features/attachments/lib/attachment-rules'
import { ExaminationForm } from '@/features/exams/components/examination-form'

const { fetchAttachments, addAttachment, removeAttachment, addExamination } = vi.hoisted(() => ({
	fetchAttachments: vi.fn(),
	addAttachment: vi.fn(),
	removeAttachment: vi.fn(),
	addExamination: vi.fn(),
}))
vi.mock('@/features/attachments/server/attachment-functions', () => ({
	fetchAttachments,
	addAttachment,
	removeAttachment,
}))
vi.mock('@/features/exams/server/examination-functions', () => ({ addExamination }))

afterEach(() => vi.restoreAllMocks())

const photo = {
	id: 'd'.repeat(24),
	examinationId,
	fileName: 'wyniki.png',
	mimeType: 'image/png',
	size: 850 * 1024,
	createdAt: new Date('2026-12-01'),
}

function pngFile(name = 'nowe.png', size = 100) {
	return new File([new Uint8Array(size)], name, { type: 'image/png' })
}

describe('<AttachmentGallery />', () => {
	it('shows each image, links it full size and offers a download', async () => {
		fetchAttachments.mockResolvedValue([photo])
		await renderWithProviders(<AttachmentGallery examinationId={examinationId} />)

		const open = await screen.findByRole('link', { name: 'Open wyniki.png (opens in a new tab)' })
		expect(open).toHaveAttribute('target', '_blank')
		expect(open.querySelector('img')).toHaveAttribute('src', `/api/attachments/${photo.id}`)
		expect(screen.getByRole('link', { name: /Download/ })).toHaveAttribute(
			'href',
			`/api/attachments/${photo.id}?download=1`,
		)
		expect(screen.getByText('850 kB')).toBeInTheDocument()
		expect(screen.queryByRole('button', { name: /Delete/ })).not.toBeInTheDocument()
		expect(screen.queryByLabelText('Add images')).not.toBeInTheDocument()
	})

	it('renders nothing on the result page when there are no attachments', async () => {
		fetchAttachments.mockResolvedValue([])
		const { container } = await renderWithProviders(<AttachmentGallery examinationId={examinationId} />)
		await vi.waitFor(() => expect(fetchAttachments).toHaveBeenCalled())
		expect(container.querySelector('section')).toBeNull()
	})

	it('uploads picked images one by one on the edit page', async () => {
		fetchAttachments.mockResolvedValue([])
		addAttachment.mockResolvedValue(photo)
		await renderWithProviders(<AttachmentGallery examinationId={examinationId} isEditable />)

		const input = await screen.findByLabelText('Add images')
		fireEvent.change(input, { target: { files: [pngFile('a.png'), pngFile('b.png')] } })

		await vi.waitFor(() => expect(addAttachment).toHaveBeenCalledTimes(2))
		const { data } = addAttachment.mock.calls[0]![0] as { data: FormData }
		expect(data).toBeInstanceOf(FormData)
		expect(data.get('examinationId')).toBe(examinationId)
		expect((data.get('file') as File).name).toBe('a.png')
	})

	it('stops a file that is too big or not an image before uploading it', async () => {
		fetchAttachments.mockResolvedValue([])
		await renderWithProviders(<AttachmentGallery examinationId={examinationId} isEditable />)
		const input = await screen.findByLabelText('Add images')

		fireEvent.change(input, { target: { files: [pngFile('huge.png', MAX_ATTACHMENT_BYTES + 1)] } })
		expect(await screen.findByRole('alert')).toHaveTextContent('This image is larger than 5 MB.')

		const svg = new File(['<svg/>'], 'logo.svg', { type: 'image/svg+xml' })
		fireEvent.change(screen.getByLabelText('Add images'), { target: { files: [svg] } })
		expect(await screen.findByRole('alert')).toHaveTextContent('Only PNG, JPG, WebP, GIF, BMP or AVIF')
		expect(addAttachment).not.toHaveBeenCalled()
	})

	it('translates the limit error from the server', async () => {
		fetchAttachments.mockResolvedValue([])
		addAttachment.mockRejectedValueOnce(new Error('tooManyAttachments'))
		await renderWithProviders(<AttachmentGallery examinationId={examinationId} isEditable />)

		fireEvent.change(await screen.findByLabelText('Add images'), { target: { files: [pngFile()] } })
		expect(await screen.findByRole('alert')).toHaveTextContent('at most 10 attachments')
	})

	it('deletes an attachment after confirmation and explains a failure', async () => {
		fetchAttachments.mockResolvedValue([photo])
		const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
		removeAttachment.mockRejectedValueOnce(new Error('down'))
		await renderWithProviders(<AttachmentGallery examinationId={examinationId} isEditable />)

		const item = within((await screen.findByRole('link', { name: /Open wyniki.png/ })).closest('figure')!)
		fireEvent.click(item.getByRole('button', { name: /Delete/ }))
		expect(removeAttachment).not.toHaveBeenCalled()

		confirm.mockReturnValue(true)
		fireEvent.click(item.getByRole('button', { name: /Delete/ }))
		expect(await screen.findByRole('alert')).toHaveTextContent('Could not delete the attachment.')
		expect(removeAttachment).toHaveBeenCalledWith({ data: photo.id })
	})
})

describe('<KeepPhotoCheckbox />', () => {
	it('names the photo and reports the choice', async () => {
		const onCheckedChange = vi.fn()
		await renderWithProviders(<KeepPhotoCheckbox fileName="wyniki.png" checked onCheckedChange={onCheckedChange} />)

		const checkbox = screen.getByRole('checkbox', { name: /Keep the photo with the examination/ })
		expect(checkbox).toBeChecked()
		expect(screen.getByText('(wyniki.png)')).toBeInTheDocument()
		fireEvent.click(checkbox)
		expect(onCheckedChange).toHaveBeenCalledWith(false)
	})
})

describe('<ExaminationForm onSaved />', () => {
	it('hands the new examination to onSaved instead of opening it', async () => {
		addExamination.mockResolvedValueOnce({ id: examinationId })
		const onSaved = vi.fn().mockResolvedValue(undefined)
		const { router } = await renderWithProviders(
			<ExaminationForm
				examTypes={[glucoseExamType]}
				source="IMAGE"
				defaultExamTypeId={glucoseExamType.id}
				onSaved={onSaved}
			/>,
		)

		fireEvent.change(screen.getByLabelText('Glucose'), { target: { value: '91' } })
		fireEvent.click(screen.getByRole('button', { name: 'Save examination' }))

		await vi.waitFor(() => expect(onSaved).toHaveBeenCalledWith(examinationId))
		expect(router.state.location.pathname).toBe('/')
	})

	it('does not call onSaved when saving failed', async () => {
		addExamination.mockRejectedValueOnce(new Error('down'))
		const onSaved = vi.fn()
		await renderWithProviders(
			<ExaminationForm
				examTypes={[glucoseExamType]}
				source="IMAGE"
				defaultExamTypeId={glucoseExamType.id}
				onSaved={onSaved}
			/>,
		)
		fireEvent.change(screen.getByLabelText('Glucose'), { target: { value: '91' } })
		fireEvent.click(screen.getByRole('button', { name: 'Save examination' }))

		expect(await screen.findByRole('alert')).toHaveTextContent('Could not save the examination.')
		expect(onSaved).not.toHaveBeenCalled()
	})
})
