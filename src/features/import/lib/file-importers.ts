import type { ExamSource } from '@prisma/client'
import type { ErrorCode } from '@/features/language/types/language-types'

type FileInfo = Pick<File, 'name' | 'type'>

/**
 * A file importer turns an uploaded file into plain text that `parseLabText` understands.
 * New formats (PDF, OCR for photos…) are added here — see ai/docs/import.md.
 */
type FileImporter = {
	source: Exclude<ExamSource, 'MANUAL'>
	accepts: (file: FileInfo) => boolean
	extractText: (file: File) => Promise<string>
}

// Typed as an error code, so the message for it must exist in every language.
const OCR_NOT_AVAILABLE: ErrorCode = 'ocrNotAvailable'

const textImporter: FileImporter = {
	source: 'TEXT',
	accepts: ({ name, type }) => type.startsWith('text/') || /\.(txt|csv)$/i.test(name),
	extractText: (file) => file.text(),
}

const imageImporter: FileImporter = {
	source: 'IMAGE',
	accepts: ({ type }) => type.startsWith('image/'),
	extractText: () => Promise.reject(new Error(OCR_NOT_AVAILABLE)),
}

const importers = [textImporter, imageImporter]

export const acceptedFileTypes = '.txt,.csv,text/plain,image/*'

export function findImporter(file: FileInfo) {
	return importers.find(({ accepts }) => accepts(file)) ?? null
}
