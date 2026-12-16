import { Download } from 'lucide-react'
import { DeleteAttachmentButton } from '@/features/attachments/components/delete-attachment-button'
import { attachmentDownloadUrl, attachmentUrl } from '@/features/attachments/lib/attachment-url'
import type { AttachmentSummary } from '@/features/attachments/types/attachment-types'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { formatFileSize } from '@/shared/lib/format'

type AttachmentItemProps = { attachment: AttachmentSummary; isEditable: boolean }

export function AttachmentItem({ attachment, isEditable }: AttachmentItemProps) {
	const { text, language } = useTranslation()
	const { id, fileName, size } = attachment

	return (
		<li>
			<figure className="attachment-item">
				<a
					href={attachmentUrl(id)}
					target="_blank"
					rel="noreferrer"
					aria-label={text.attachments.open(fileName)}
				>
					<img className="attachment-thumb" src={attachmentUrl(id)} alt={fileName} loading="lazy" />
				</a>
				<figcaption className="attachment-caption">
					<span className="truncate font-medium" title={fileName}>
						{fileName}
					</span>
					<data className="text-muted-foreground" value={size}>
						{formatFileSize(size, language)}
					</data>
					<span className="flex flex-wrap gap-1">
						<a
							className="nav-link inline-flex items-center gap-1"
							href={attachmentDownloadUrl(id)}
							download={fileName}
						>
							<Download className="size-4" /> {text.attachments.download}
						</a>
						{isEditable && <DeleteAttachmentButton attachment={attachment} />}
					</span>
				</figcaption>
			</figure>
		</li>
	)
}
