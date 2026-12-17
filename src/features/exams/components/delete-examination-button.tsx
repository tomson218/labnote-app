import type { Examination } from '@prisma/client'
import { Trash2 } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { useDeleteExamination } from '@/features/exams/api/mutations/delete-examination-mutation'
import { useTranslation } from '@/features/language/hooks/use-translation'

type DeleteExaminationButtonProps = {
	examinationId: Examination['id']
	/** Runs after a successful delete, for example to leave the deleted examination's page. */
	onDeleted: () => Promise<void> | void
}

export function DeleteExaminationButton({ examinationId, onDeleted }: DeleteExaminationButtonProps) {
	const { text } = useTranslation()
	const { mutateAsync: deleteExamination, isPending, isError } = useDeleteExamination()

	async function handleDeleteExaminationClick() {
		if (!window.confirm(text.examination.deleteConfirm)) return
		try {
			await deleteExamination(examinationId)
			await onDeleted()
		} catch {
			// The button becomes clickable again and the error below explains what happened.
		}
	}

	return (
		<>
			<Button variant="outline" onClick={handleDeleteExaminationClick} disabled={isPending}>
				<Trash2 /> {text.common.delete}
			</Button>
			{isError && (
				<p role="alert" className="field-error">
					{text.errors.deleteFailed}
				</p>
			)}
		</>
	)
}
