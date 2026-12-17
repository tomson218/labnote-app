import { describe, expect, it } from 'vitest'
import {
	cleanFileName,
	detectImageType,
	MAX_ATTACHMENT_BYTES,
	uploadProblem,
} from '@/features/attachments/lib/attachment-rules'
import { attachmentDownloadUrl, attachmentUrl } from '@/features/attachments/lib/attachment-url'
import { attachmentUploadSchema, toUploadFormData } from '@/features/attachments/schemas/attachment-schema'
import { formatFileSize } from '@/shared/lib/format'

function bytesOf(...parts: (number[] | string)[]) {
	return new Uint8Array(
		parts.flatMap((part) => (typeof part === 'string' ? [...part].map((c) => c.charCodeAt(0)) : part)),
	)
}

describe('detectImageType', () => {
	it('recognises images by their first bytes', () => {
		expect(detectImageType(bytesOf([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a]))).toBe('image/png')
		expect(detectImageType(bytesOf([0xff, 0xd8, 0xff, 0xe0]))).toBe('image/jpeg')
		expect(detectImageType(bytesOf('GIF89a'))).toBe('image/gif')
		expect(detectImageType(bytesOf('RIFF', [0, 0, 0, 0], 'WEBPVP8 '))).toBe('image/webp')
		expect(detectImageType(bytesOf('BM', [0, 0]))).toBe('image/bmp')
		expect(detectImageType(bytesOf([0, 0, 0, 0x1c], 'ftypavif'))).toBe('image/avif')
	})

	it('rejects anything else, SVG included, whatever the file claims to be', () => {
		expect(detectImageType(bytesOf('<svg xmlns="http://www.w3.org/2000/svg">'))).toBeNull()
		expect(detectImageType(bytesOf('%PDF-1.7'))).toBeNull()
		expect(detectImageType(bytesOf('Hemoglobina 13,4'))).toBeNull()
		expect(detectImageType(new Uint8Array())).toBeNull()
	})
})

describe('uploadProblem', () => {
	it('accepts supported images up to the size limit', () => {
		expect(uploadProblem({ type: 'image/png', size: 1000 })).toBeNull()
		expect(uploadProblem({ type: 'image/jpeg', size: MAX_ATTACHMENT_BYTES })).toBeNull()
	})

	it('explains what is wrong', () => {
		expect(uploadProblem({ type: 'image/svg+xml', size: 1000 })).toBe('unsupportedImage')
		expect(uploadProblem({ type: 'application/pdf', size: 1000 })).toBe('unsupportedImage')
		expect(uploadProblem({ type: 'image/png', size: 0 })).toBe('unsupportedImage')
		expect(uploadProblem({ type: 'image/png', size: MAX_ATTACHMENT_BYTES + 1 })).toBe('attachmentTooLarge')
	})
})

describe('cleanFileName', () => {
	it('keeps only a safe, short base name', () => {
		expect(cleanFileName('C:\\Users\\anna\\wyniki krwi.png')).toBe('wyniki krwi.png')
		expect(cleanFileName('../../etc/passwd')).toBe('passwd')
		expect(cleanFileName('zdjęcie\u0000\u001f\u007f.jpg')).toBe('zdjęcie.jpg')
		expect(cleanFileName('   ')).toBe('image')
		expect(cleanFileName(`${'a'.repeat(200)}.png`)).toHaveLength(120)
	})
})

describe('attachmentUploadSchema', () => {
	const examinationId = 'a'.repeat(24)

	it('reads the examination id and the file from FormData', () => {
		const file = new File([new Uint8Array([1, 2, 3])], 'wyniki.png', { type: 'image/png' })
		const parsed = attachmentUploadSchema.parse(toUploadFormData({ examinationId, file }))
		expect(parsed.examinationId).toBe(examinationId)
		expect(parsed.file.name).toBe('wyniki.png')
	})

	it('rejects a bad id, a missing file, an empty file and a file over the limit', () => {
		const file = new File([new Uint8Array([1])], 'a.png')
		const empty = new File([], 'a.png')
		const huge = new File([new Uint8Array(MAX_ATTACHMENT_BYTES + 1)], 'a.png')
		const missing = new FormData()
		missing.set('examinationId', examinationId)

		expect(attachmentUploadSchema.safeParse(toUploadFormData({ examinationId: 'nope', file })).success).toBe(false)
		expect(attachmentUploadSchema.safeParse(missing).success).toBe(false)
		expect(attachmentUploadSchema.safeParse(toUploadFormData({ examinationId, file: empty })).success).toBe(false)
		expect(attachmentUploadSchema.safeParse(toUploadFormData({ examinationId, file: huge })).success).toBe(false)
	})
})

describe('attachment urls and sizes', () => {
	it('points at the owner-only image route', () => {
		expect(attachmentUrl('b'.repeat(24))).toBe(`/api/attachments/${'b'.repeat(24)}`)
		expect(attachmentDownloadUrl('b'.repeat(24))).toBe(`/api/attachments/${'b'.repeat(24)}?download=1`)
	})

	it('formats sizes in kB under 1 MB and in MB above', () => {
		expect(formatFileSize(850 * 1024, 'en')).toBe('850 kB')
		expect(formatFileSize(2.4 * 1024 * 1024, 'en')).toBe('2.4 MB')
		expect(formatFileSize(2.4 * 1024 * 1024, 'pl')).toBe('2,4 MB')
		expect(formatFileSize(10, 'en')).toBe('0.1 kB')
	})
})
