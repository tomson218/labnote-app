// Server only: answers GET /api/attachments/$id with the image itself.
import type { Attachment } from '@prisma/client'
import { readSessionUser } from '@/features/auth/server/read-session'
import { getAttachmentFile } from '@/features/attachments/data/attachment-repository'
import type { AttachmentFile } from '@/features/attachments/types/attachment-types'
import { objectIdSchema } from '@/shared/lib/validation'

type AttachmentRequest = { id: Attachment['id']; isDownload: boolean }

/** `filename*` carries any name (Polish letters too); the plain `filename` is an ASCII fallback. */
function contentDisposition(fileName: AttachmentFile['fileName'], isDownload: boolean) {
	const kind = isDownload ? 'attachment' : 'inline'
	const asciiName = fileName.replace(/[^\x20-\x7e]|["\\]/g, '_')
	return `${kind}; filename="${asciiName}"; filename*=UTF-8''${encodeURIComponent(fileName)}`
}

function imageResponse({ fileName, mimeType, size, data }: AttachmentFile, isDownload: boolean) {
	return new Response(data, {
		headers: {
			'Content-Type': mimeType,
			'Content-Length': String(size),
			'Content-Disposition': contentDisposition(fileName, isDownload),
			// Medical images: never stored by shared caches, and never run as anything but an image.
			'Cache-Control': 'private, max-age=3600',
			'X-Content-Type-Options': 'nosniff',
			'Content-Security-Policy': "default-src 'none'; sandbox",
		},
	})
}

/** 401 without a session; 404 for a bad id or someone else's attachment, so ids reveal nothing. */
export async function respondWithAttachment({ id, isDownload }: AttachmentRequest) {
	const user = await readSessionUser()
	if (!user) return new Response(null, { status: 401 })
	if (!objectIdSchema.safeParse(id).success) return new Response(null, { status: 404 })
	const file = await getAttachmentFile(user.id, id)
	if (!file) return new Response(null, { status: 404 })
	return imageResponse(file, isDownload)
}
