import type { Attachment } from '@prisma/client'
import type { ErrorCode } from '@/features/language/types/language-types'

/** Each image is stored inside its MongoDB document (16 MB limit), so it has to stay well below that. */
export const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024

export const MAX_ATTACHMENTS_PER_EXAMINATION = 10

/** Raster images only. SVG is left out on purpose: it can carry scripts. */
const imageSignatures = [
	{ mimeType: 'image/png', matches: (bytes: Uint8Array) => startsWith(bytes, [0x89, 0x50, 0x4e, 0x47]) },
	{ mimeType: 'image/jpeg', matches: (bytes: Uint8Array) => startsWith(bytes, [0xff, 0xd8, 0xff]) },
	{ mimeType: 'image/gif', matches: (bytes: Uint8Array) => textAt(bytes, 0, 4) === 'GIF8' },
	{
		mimeType: 'image/webp',
		matches: (bytes: Uint8Array) => textAt(bytes, 0, 4) === 'RIFF' && textAt(bytes, 8, 4) === 'WEBP',
	},
	{ mimeType: 'image/bmp', matches: (bytes: Uint8Array) => textAt(bytes, 0, 2) === 'BM' },
	{ mimeType: 'image/avif', matches: (bytes: Uint8Array) => textAt(bytes, 4, 8) === 'ftypavif' },
] as const

export type ImageMimeType = (typeof imageSignatures)[number]['mimeType']

/** For `<input accept>`: the browser filters the picker, the server still checks the bytes. */
export const acceptedImageTypes = imageSignatures.map(({ mimeType }) => mimeType).join(',')

function startsWith(bytes: Uint8Array, signature: number[]) {
	return signature.every((byte, index) => bytes[index] === byte)
}

function textAt(bytes: Uint8Array, start: number, length: number) {
	return String.fromCharCode(...bytes.subarray(start, start + length))
}

/**
 * The image type read from the file's first bytes. The name and the type the browser reports can be
 * wrong or forged, so the stored and served type always comes from here.
 */
export function detectImageType(bytes: Uint8Array): ImageMimeType | null {
	return imageSignatures.find(({ matches }) => matches(bytes))?.mimeType ?? null
}

const DELETE_CHARACTER = 127

function isPrintable(character: string) {
	const code = character.charCodeAt(0)
	return code >= 32 && code !== DELETE_CHARACTER
}

/** A file name safe to show and to put in a download header: no folders, no control characters. */
export function cleanFileName(name: Attachment['fileName']) {
	const baseName = name.split(/[\\/]/).at(-1) ?? ''
	const printable = [...baseName].filter(isPrintable).join('').trim()
	return printable.slice(0, 120) || 'image'
}

type FileFacts = Pick<File, 'size' | 'type'>

const acceptedMimeTypes: readonly string[] = imageSignatures.map(({ mimeType }) => mimeType)

/** Checked in the browser before uploading, so the user gets a clear message. The server checks again. */
export function uploadProblem({ size, type }: FileFacts): ErrorCode | null {
	if (!acceptedMimeTypes.includes(type)) return 'unsupportedImage'
	if (size === 0) return 'unsupportedImage'
	if (size > MAX_ATTACHMENT_BYTES) return 'attachmentTooLarge'
	return null
}
