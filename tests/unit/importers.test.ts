import { beforeEach, describe, expect, it, vi } from 'vitest'
import { findImporter } from '@/features/import/lib/file-importers'
import { keepDecimalText, parseDecimal } from '@/shared/lib/format'

type Logger = (message: { status: string; progress: number }) => void

const tesseract = vi.hoisted(() => ({
	recognize: vi.fn(),
	terminate: vi.fn(),
	createWorker: vi.fn(),
}))

vi.mock('tesseract.js', () => ({
	OEM: { LSTM_ONLY: 1 },
	createWorker: tesseract.createWorker,
}))

function ignoreProgress() {}

describe('findImporter', () => {
	beforeEach(() => {
		vi.clearAllMocks()
		tesseract.createWorker.mockImplementation(
			async (_language: string, _engine: number, { logger }: { logger: Logger }) => {
				logger({ status: 'loading language traineddata', progress: 1 })
				logger({ status: 'recognizing text', progress: 0.5 })
				return { recognize: tesseract.recognize, terminate: tesseract.terminate }
			},
		)
	})

	it('reads text files', async () => {
		const file = new File(['HGB 13'], 'wyniki.txt', { type: 'text/plain' })
		const importer = findImporter(file)
		expect(importer?.source).toBe('TEXT')
		await expect(importer?.extractText(file, ignoreProgress)).resolves.toBe('HGB 13')
	})

	it('reads photos with OCR from the app itself and reports progress', async () => {
		tesseract.recognize.mockResolvedValue({ data: { text: 'Hemoglobina 13,4 g/dl' } })
		const onProgress = vi.fn()
		const file = new File([new Uint8Array([1])], 'scan.jpg', { type: 'image/jpeg' })
		const importer = findImporter(file)

		expect(importer?.source).toBe('IMAGE')
		await expect(importer?.extractText(file, onProgress)).resolves.toBe('Hemoglobina 13,4 g/dl')
		expect(tesseract.createWorker).toHaveBeenCalledWith(
			'pol',
			1,
			expect.objectContaining({ workerPath: '/ocr/worker.min.js', corePath: '/ocr', langPath: '/ocr/lang' }),
		)
		expect(onProgress).toHaveBeenCalledExactlyOnceWith(0.5)
		expect(tesseract.terminate).toHaveBeenCalled()
	})

	it('reports ocrFailed when the photo cannot be read', async () => {
		tesseract.recognize.mockRejectedValue(new Error('broken image'))
		const file = new File([new Uint8Array([1])], 'scan.png', { type: 'image/png' })

		await expect(findImporter(file)?.extractText(file, ignoreProgress)).rejects.toThrow('ocrFailed')
		expect(tesseract.terminate).toHaveBeenCalled()
	})

	it('returns null for unsupported files', () => {
		expect(findImporter({ name: 'report.docx', type: 'application/msword' })).toBeNull()
	})
})

describe('parseDecimal', () => {
	it.each([
		['13,4', 13.4],
		[' 7 ', 7],
		['', null],
		['abc', null],
	])('%s → %s', (raw, expected) => {
		expect(parseDecimal(raw)).toBe(expected)
	})
})

describe('keepDecimalText', () => {
	it.each([
		['13,4', '13,4'],
		['12a.5x', '12.5'],
		['1,2.3', '1,23'],
		['mg/dl', ''],
		['-5', '5'],
	])('%s → %s', (typed, expected) => {
		expect(keepDecimalText(typed)).toBe(expected)
	})
})
