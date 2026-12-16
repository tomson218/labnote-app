import type { Attachment } from '@prisma/client'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { attachmentKeys } from '@/features/attachments/api/queries/attachment-keys'
import { removeAttachment } from '@/features/attachments/server/attachment-functions'

export function useDeleteAttachment() {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: (id: Attachment['id']) => removeAttachment({ data: id }),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: attachmentKeys.all }),
	})
}
