import type { Examination } from '@prisma/client'
import { useNavigate } from '@tanstack/react-router'
import { Trash2 } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { useDeleteExamination } from '@/features/exams/api/mutations/delete-examination-mutation'
import { useTranslation } from '@/features/language/hooks/use-translation'

type DeleteExaminationButtonProps = { examinationId: Examination['id'] }

export function DeleteExaminationButton({ examinationId }: DeleteExaminationButtonProps) {
	const navigate = useNavigate()
	const { text } = useTranslation()
	const { mutateAsync: deleteExamination, isPending, isError } = useDeleteExamination()

	async function handleClick() {
		if (!window.confirm(text.examination.deleteConfirm)) return
		try {
			await deleteExamination(examinationId)
			await navigate({ to: '/results' })
		} catch {
			// The button becomes clickable again and the error below explains what happened.
		}
	}

	return (
		<>
			<Button variant="outline" onClick={handleClick} disabled={isPending}>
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
