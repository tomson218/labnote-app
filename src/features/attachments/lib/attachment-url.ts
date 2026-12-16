import type { Attachment } from '@prisma/client'

/** Served by `routes/api/attachments/$id.ts`, only to the attachment's owner. */
export function attachmentUrl(id: Attachment['id']) {
	return `/api/attachments/${id}`
}

export function attachmentDownloadUrl(id: Attachment['id']) {
	return `${attachmentUrl(id)}?download=1`
}
