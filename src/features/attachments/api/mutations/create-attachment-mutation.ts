import { useMutation, useQueryClient } from '@tanstack/react-query'
import { attachmentKeys } from '@/features/attachments/api/queries/attachment-keys'
import { toUploadFormData } from '@/features/attachments/schemas/attachment-schema'
import { addAttachment } from '@/features/attachments/server/attachment-functions'
import type { AttachmentUpload } from '@/features/attachments/types/attachment-types'

export function useCreateAttachment() {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: (upload: AttachmentUpload) => addAttachment({ data: toUploadFormData(upload) }),
		onSuccess: (_created, { examinationId }) =>
			queryClient.invalidateQueries({ queryKey: attachmentKeys.ofExamination(examinationId) }),
	})
}
