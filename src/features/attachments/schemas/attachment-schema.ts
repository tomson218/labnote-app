import { z } from 'zod'
import { MAX_ATTACHMENT_BYTES } from '@/features/attachments/lib/attachment-rules'
import type { AttachmentUpload } from '@/features/attachments/types/attachment-types'
import { objectIdSchema } from '@/shared/lib/validation'

const imageFileSchema = z
	.instanceof(File, { error: 'unsupportedImage' })
	.refine(({ size }) => size > 0, 'unsupportedImage')
	.refine(({ size }) => size <= MAX_ATTACHMENT_BYTES, 'attachmentTooLarge')

/** The upload arrives as FormData (`examinationId`, `file`), so the image travels as a real file, not text. */
export const attachmentUploadSchema = z
	.instanceof(FormData)
	.transform((formData) => ({ examinationId: formData.get('examinationId'), file: formData.get('file') }))
	.pipe(z.object({ examinationId: objectIdSchema, file: imageFileSchema })) satisfies z.ZodType<
	AttachmentUpload,
	FormData
>

/** Builds the FormData `attachmentUploadSchema` reads. */
export function toUploadFormData({ examinationId, file }: AttachmentUpload) {
	const formData = new FormData()
	formData.set('examinationId', examinationId)
	formData.set('file', file)
	return formData
}
