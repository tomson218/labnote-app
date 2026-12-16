import type { Examination } from '@prisma/client'
import { queryOptions } from '@tanstack/react-query'
import { attachmentKeys } from '@/features/attachments/api/queries/attachment-keys'
import { fetchAttachments } from '@/features/attachments/server/attachment-functions'

export function attachmentsQueryOptions(examinationId: Examination['id']) {
	return queryOptions({
		queryKey: attachmentKeys.ofExamination(examinationId),
		queryFn: () => fetchAttachments({ data: examinationId }),
	})
}
