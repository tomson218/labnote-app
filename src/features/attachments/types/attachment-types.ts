// Built from the Prisma model with Pick/Omit, like the examination types.
import type { Attachment } from '@prisma/client'

export type AttachmentInput = Omit<Attachment, 'id' | 'createdAt'>

/** What lists and galleries need: everything except the bytes. */
export type AttachmentSummary = Pick<
	Attachment,
	'id' | 'examinationId' | 'fileName' | 'mimeType' | 'size' | 'createdAt'
>

/** What the download route sends back. */
export type AttachmentFile = Pick<Attachment, 'fileName' | 'mimeType' | 'size' | 'data'>

export type AttachmentUpload = { examinationId: Attachment['examinationId']; file: File }
