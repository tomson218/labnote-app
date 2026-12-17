import type { Examination } from '@prisma/client'

/** Every attachment query starts with `attachmentKeys.all`, so one invalidation refreshes them all. */
export const attachmentKeys = {
	all: ['attachments'] as const,
	ofExamination: (examinationId: Examination['id']) => ['attachments', 'examination', examinationId] as const,
}
