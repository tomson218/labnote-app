// Database access for attachments. Server only. Every query is limited to one user's data.
import type { Attachment, Examination, User } from '@prisma/client'
import { db } from '@/shared/lib/db'
import type { AttachmentInput } from '@/features/attachments/types/attachment-types'

/** Everything but the bytes: lists never load the images themselves. */
const summaryFields = {
	id: true,
	examinationId: true,
	fileName: true,
	mimeType: true,
	size: true,
	createdAt: true,
} as const

export function listAttachments(userId: User['id'], examinationId: Examination['id']) {
	return db.attachment.findMany({
		where: { userId, examinationId },
		select: summaryFields,
		orderBy: { createdAt: 'asc' },
	})
}

export function countAttachments(userId: User['id'], examinationId: Examination['id']) {
	return db.attachment.count({ where: { userId, examinationId } })
}

/** True only when the examination exists and belongs to the user. */
export async function ownsExamination(userId: User['id'], examinationId: Examination['id']) {
	const count = await db.examination.count({ where: { id: examinationId, userId } })
	return count > 0
}

export function getAttachmentFile(userId: User['id'], id: Attachment['id']) {
	return db.attachment.findFirst({
		where: { id, userId },
		select: { fileName: true, mimeType: true, size: true, data: true },
	})
}

export function createAttachment(input: AttachmentInput) {
	return db.attachment.create({ data: input, select: summaryFields })
}

/** Returns how many attachments were deleted (0 when the id belongs to someone else). */
export async function deleteAttachment(userId: User['id'], id: Attachment['id']) {
	const { count } = await db.attachment.deleteMany({ where: { id, userId } })
	return count
}
