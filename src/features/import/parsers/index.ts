import type { ExamSource } from '@prisma/client'

/**
 * A file importer turns an uploaded file into plain text that `parseLabText` understands.
 * Add new formats here (PDF, OCR for photos…) — see ai/docs/import.md.
 */
type FileImporter = {
  source: Exclude<ExamSource, 'MANUAL'>
  label: string
  accepts: (file: Pick<File, 'name' | 'type'>) => boolean
  extractText: (file: File) => Promise<string>
}

const textImporter: FileImporter = {
  source: 'TEXT',
  label: 'Text file',
  accepts: (file) => file.type.startsWith('text/') || /\.(txt|csv)$/i.test(file.name),
  extractText: (file) => file.text(),
}

const imageImporter: FileImporter = {
  source: 'IMAGE',
  label: 'Photo / scan',
  accepts: (file) => file.type.startsWith('image/'),
  extractText: () =>
    Promise.reject(new Error('Reading photos is not available yet — paste the text instead.')),
}

const importers = [textImporter, imageImporter]

export const acceptedFileTypes = '.txt,.csv,text/plain,image/*'

export const findImporter = (file: Pick<File, 'name' | 'type'>) =>
  importers.find((importer) => importer.accepts(file)) ?? null
