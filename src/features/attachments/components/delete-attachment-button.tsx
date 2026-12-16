import { Trash2 } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { useDeleteAttachment } from '@/features/attachments/api/mutations/delete-attachment-mutation'
import type { AttachmentSummary } from '@/features/attachments/types/attachment-types'
import { useTranslation } from '@/features/language/hooks/use-translation'

type DeleteAttachmentButtonProps = { attachment: Pick<AttachmentSummary, 'id' | 'fileName'> }

export function DeleteAttachmentButton({ attachment }: DeleteAttachmentButtonProps) {
	const { text } = useTranslation()
	const { mutateAsync: deleteAttachment, isPending, isError } = useDeleteAttachment()

	async function handleDeleteAttachmentClick() {
		if (!window.confirm(text.attachments.deleteConfirm(attachment.fileName))) return
		try {
			await deleteAttachment(attachment.id)
		} catch {
			// The error below explains what happened.
		}
	}

	return (
		<>
			<Button type="button" variant="ghost" size="sm" onClick={handleDeleteAttachmentClick} disabled={isPending}>
				<Trash2 /> {text.common.delete}
			</Button>
			{isError && (
				<p role="alert" className="field-error">
					{text.errors.attachmentDeleteFailed}
				</p>
			)}
		</>
	)
}
