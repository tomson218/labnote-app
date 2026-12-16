// Server functions for attachments. `authMiddleware` puts the signed-in user's id into `context.userId`.
import { notFound } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { authMiddleware } from '@/features/auth/server/auth-middleware'
import {
	countAttachments,
	createAttachment,
	deleteAttachment,
	listAttachments,
	ownsExamination,
} from '@/features/attachments/data/attachment-repository'
import {
	cleanFileName,
	detectImageType,
	MAX_ATTACHMENTS_PER_EXAMINATION,
} from '@/features/attachments/lib/attachment-rules'
import { attachmentUploadSchema } from '@/features/attachments/schemas/attachment-schema'
import type { ErrorCode } from '@/features/language/types/language-types'
import { objectIdSchema } from '@/shared/lib/validation'

// Typed as error codes, so the message for each must exist in every language.
const TOO_MANY: ErrorCode = 'tooManyAttachments'
const NOT_AN_IMAGE: ErrorCode = 'unsupportedImage'

export const fetchAttachments = createServerFn({ method: 'GET' })
	.middleware([authMiddleware])
	.validator(objectIdSchema)
	.handler(({ data, context }) => listAttachments(context.userId, data))

export const addAttachment = createServerFn({ method: 'POST' })
	.middleware([authMiddleware])
	.validator(attachmentUploadSchema)
	.handler(async ({ data: { examinationId, file }, context: { userId } }) => {
		if (!(await ownsExamination(userId, examinationId))) throw notFound()
		if ((await countAttachments(userId, examinationId)) >= MAX_ATTACHMENTS_PER_EXAMINATION) {
			throw new Error(TOO_MANY)
		}
		const bytes = new Uint8Array(await file.arrayBuffer())
		const mimeType = detectImageType(bytes)
		if (!mimeType) throw new Error(NOT_AN_IMAGE)
		return createAttachment({
			userId,
			examinationId,
			fileName: cleanFileName(file.name),
			mimeType,
			size: bytes.byteLength,
			data: bytes,
		})
	})

export const removeAttachment = createServerFn({ method: 'POST' })
	.middleware([authMiddleware])
	.validator(objectIdSchema)
	.handler(async ({ data, context }) => {
		const deletedCount = await deleteAttachment(context.userId, data)
		if (deletedCount === 0) throw notFound()
		return { id: data }
	})
