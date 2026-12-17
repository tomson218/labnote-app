/** Where vite.config.ts puts the OCR engine; served by the app itself, never by a CDN. */
const OCR_ASSETS = '/ocr'

type ProgressListener = (progress: number) => void

function reportRecognitionProgress(onProgress: ProgressListener) {
	return ({ status, progress }: { status: string; progress: number }) => {
		if (status === 'recognizing text') onProgress(progress)
	}
}

/**
 * Reads the text of a photo or scan with tesseract.js (classic OCR, no AI service).
 * Everything runs in the browser; the image never leaves the user's computer.
 */
export async function readImageText(file: File, onProgress: ProgressListener) {
	// Loaded on demand, so the OCR library stays out of the main bundle.
	const { createWorker, OEM } = await import('tesseract.js')
	const worker = await createWorker('pol', OEM.LSTM_ONLY, {
		workerPath: `${OCR_ASSETS}/worker.min.js`,
		corePath: OCR_ASSETS,
		langPath: `${OCR_ASSETS}/lang`,
		logger: reportRecognitionProgress(onProgress),
	})
	try {
		const { data } = await worker.recognize(file)
		return data.text
	} finally {
		await worker.terminate()
	}
}
