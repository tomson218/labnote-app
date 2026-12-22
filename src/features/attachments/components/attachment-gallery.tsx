import type { Examination } from '@prisma/client'
import { useSuspenseQuery } from '@tanstack/react-query'
import { attachmentsQueryOptions } from '@/features/attachments/api/queries/attachments-query'
import { AddAttachmentsInput } from '@/features/attachments/components/add-attachments-input'
import { AttachmentItem } from '@/features/attachments/components/attachment-item'
import { useTranslation } from '@/features/language/hooks/use-translation'

type AttachmentGalleryProps = {
	examinationId: Examination['id']
	/** The edit page can add and delete; the result page only shows. */
	isEditable?: boolean
}

export function AttachmentGallery({ examinationId, isEditable = false }: AttachmentGalleryProps) {
	const { text } = useTranslation()
	const { data: attachments } = useSuspenseQuery(attachmentsQueryOptions(examinationId))
	const hasAttachments = attachments.length > 0
	const isHidden = !hasAttachments && !isEditable

	if (isHidden) return null

	return (
		<section
			id="attachment-gallery"
			className="flex scroll-mt-6 flex-col gap-4 surface-pad"
			aria-labelledby="attachments-title"
		>
			<h2 id="attachments-title" className="section-title">
				{text.attachments.title}
			</h2>
			{hasAttachments && (
				<ul className="attachment-grid">
					{attachments.map((attachment) => (
						<AttachmentItem key={attachment.id} attachment={attachment} isEditable={isEditable} />
					))}
				</ul>
			)}
			{isEditable && <AddAttachmentsInput examinationId={examinationId} />}
		</section>
	)
}
