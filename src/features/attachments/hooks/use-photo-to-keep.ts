import type { Examination } from '@prisma/client'
import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useCreateAttachment } from '@/features/attachments/api/mutations/create-attachment-mutation'

/**
 * The photo an import was read from, and whether to keep it. `onSaved` (for `ExaminationForm`) attaches
 * it to the new examination and then opens it; if attaching fails, the result page says so.
 */
export function usePhotoToKeep() {
	const navigate = useNavigate()
	const { mutateAsync: createAttachment } = useCreateAttachment()
	const [photo, setPhoto] = useState<File | null>(null)
	const [isKept, setIsKept] = useState(true)

	async function tryAttachPhoto(examinationId: Examination['id'], file: File) {
		try {
			await createAttachment({ examinationId, file })
			return undefined
		} catch {
			return 'failed' as const
		}
	}

	async function attachPhotoAndOpen(examinationId: Examination['id']) {
		const attachment = photo ? await tryAttachPhoto(examinationId, photo) : undefined
		await navigate({ to: '/results/$id', params: { id: examinationId }, search: { attachment } })
	}

	const shouldKeep = photo !== null && isKept
	return { photo, setPhoto, isKept, setIsKept, onSaved: shouldKeep ? attachPhotoAndOpen : undefined }
}
