import type { ExamSource } from '@prisma/client'
import { readImageText } from '@/features/import/lib/image-text'
import type { ErrorCode } from '@/features/language/types/language-types'

type FileInfo = Pick<File, 'name' | 'type'>

/**
 * A file importer turns an uploaded file into plain text that `parseLabText` understands.
 * New formats (PDF…) are added here — see ai/docs/import.md.
 */
type FileImporter = {
	source: Exclude<ExamSource, 'MANUAL'>
	accepts: (file: FileInfo) => boolean
	/** `onProgress` gets 0–1 while a slow importer (OCR) works. */
	extractText: (file: File, onProgress: (progress: number) => void) => Promise<string>
}

// Typed as an error code, so the message for it must exist in every language.
const OCR_FAILED: ErrorCode = 'ocrFailed'

const textImporter: FileImporter = {
	source: 'TEXT',
	accepts: ({ name, type }) => type.startsWith('text/') || /\.(txt|csv)$/i.test(name),
	extractText: (file) => file.text(),
}

const imageImporter: FileImporter = {
	source: 'IMAGE',
	accepts: ({ type }) => type.startsWith('image/'),
	extractText: async (file, onProgress) => {
		try {
			return await readImageText(file, onProgress)
		} catch (error) {
			throw new Error(OCR_FAILED, { cause: error })
		}
	},
}

const importers = [textImporter, imageImporter]

export const acceptedFileTypes = '.txt,.csv,text/plain,image/*'

export function findImporter(file: FileInfo) {
	return importers.find(({ accepts }) => accepts(file)) ?? null
}
