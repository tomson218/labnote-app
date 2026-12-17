import type { Examination } from '@prisma/client'
import { useState, type ChangeEvent } from 'react'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { useCreateAttachment } from '@/features/attachments/api/mutations/create-attachment-mutation'
import { acceptedImageTypes, uploadProblem } from '@/features/attachments/lib/attachment-rules'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { translateError } from '@/features/language/lib/translate-error'
import type { ErrorCode } from '@/features/language/types/language-types'

type AddAttachmentsInputProps = { examinationId: Examination['id'] }

const UPLOAD_FAILED: ErrorCode = 'attachmentUploadFailed'

/** A server error carries a known code (e.g. `tooManyAttachments`); anything else is a generic failure. */
function errorCodeOf(error: unknown) {
	if (error instanceof Error && error.message.length < 40) return error.message
	return UPLOAD_FAILED
}

export function AddAttachmentsInput({ examinationId }: AddAttachmentsInputProps) {
	const { text } = useTranslation()
	const { mutateAsync: createAttachment, isPending } = useCreateAttachment()
	const [errorCode, setErrorCode] = useState<string | null>(null)
	// A new key gives a fresh, empty input, so picking the same file again still uploads it.
	const [inputKey, setInputKey] = useState(0)

	/** One after another, so the server's per-examination limit is checked against every earlier upload. */
	async function uploadAll(files: File[]) {
		await files.reduce(async (previous, file) => {
			await previous
			await createAttachment({ examinationId, file })
		}, Promise.resolve())
	}

	async function handleAttachmentFilesChange({ target }: ChangeEvent<HTMLInputElement>) {
		const files = [...(target.files ?? [])]
		setInputKey((key) => key + 1)
		const problem = files.map(uploadProblem).find(Boolean) ?? null
		setErrorCode(problem)
		if (problem) return
		try {
			await uploadAll(files)
		} catch (error) {
			setErrorCode(errorCodeOf(error))
		}
	}

	return (
		<p className="field">
			<Label htmlFor="attachments">{isPending ? text.attachments.uploading : text.attachments.add}</Label>
			<Input
				key={inputKey}
				id="attachments"
				type="file"
				accept={acceptedImageTypes}
				multiple
				disabled={isPending}
				onChange={handleAttachmentFilesChange}
			/>
			<small className="field-hint">{text.attachments.hint}</small>
			{errorCode && (
				<span role="alert" className="field-error">
					{translateError(text, errorCode)}
				</span>
			)}
		</p>
	)
}
