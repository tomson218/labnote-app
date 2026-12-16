// Runs against the second MongoDB (mongo-test). See tests/setup/integration.ts.
import { describe, expect, it } from 'vitest'
import {
	countAttachments,
	createAttachment,
	deleteAttachment,
	getAttachmentFile,
	listAttachments,
	ownsExamination,
} from '@/features/attachments/data/attachment-repository'
import { createExamination, deleteExamination } from '@/features/exams/data/examination-repository'
import { db } from '@/shared/lib/db'
import { buildExamination, createUser, seedExamTypes } from '@tests/setup/integration-factories'

const pngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3])

async function examinationOf(name: string) {
	const user = await createUser(name)
	const { byCode } = await seedExamTypes()
	const { id } = await createExamination(buildExamination(user.id, byCode('GLU').id))
	return { userId: user.id, examinationId: id }
}

function photoFor({ userId, examinationId }: Awaited<ReturnType<typeof examinationOf>>) {
	return {
		userId,
		examinationId,
		fileName: 'wyniki.png',
		mimeType: 'image/png',
		size: pngBytes.byteLength,
		data: pngBytes,
	}
}

describe('attachments repository', () => {
	it('stores an image and lists it without loading the bytes', async () => {
		const owner = await examinationOf('Anna')
		const { id } = await createAttachment(photoFor(owner))

		const [listed] = await listAttachments(owner.userId, owner.examinationId)
		expect(listed).toEqual(expect.objectContaining({ id, fileName: 'wyniki.png', size: pngBytes.byteLength }))
		expect(listed).not.toHaveProperty('data')

		const file = await getAttachmentFile(owner.userId, id)
		expect(new Uint8Array(file!.data)).toEqual(pngBytes)
		expect(await countAttachments(owner.userId, owner.examinationId)).toBe(1)
	})

	it("never shows or deletes another user's attachments", async () => {
		const anna = await examinationOf('Anna')
		const bartek = await examinationOf('Bartek')
		const { id } = await createAttachment(photoFor(anna))

		expect(await ownsExamination(bartek.userId, anna.examinationId)).toBe(false)
		expect(await ownsExamination(anna.userId, anna.examinationId)).toBe(true)
		expect(await listAttachments(bartek.userId, anna.examinationId)).toEqual([])
		expect(await getAttachmentFile(bartek.userId, id)).toBeNull()
		expect(await deleteAttachment(bartek.userId, id)).toBe(0)
		expect(await deleteAttachment(anna.userId, id)).toBe(1)
		expect(await getAttachmentFile(anna.userId, id)).toBeNull()
	})

	it('goes away with its examination', async () => {
		const owner = await examinationOf('Anna')
		await createAttachment(photoFor(owner))

		expect(await deleteExamination(owner.userId, owner.examinationId)).toBe(1)
		expect(await db.attachment.count({ where: { examinationId: owner.examinationId } })).toBe(0)
	})
})
