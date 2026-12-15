import { useNavigate } from '@tanstack/react-router'
import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useDeleteExamination } from '@/features/exams/queries/examination-mutations'
import { useI18n } from '@/features/i18n/hooks/use-i18n'

type DeleteExaminationButtonProps = { examinationId: string }

export function DeleteExaminationButton({ examinationId }: DeleteExaminationButtonProps) {
	const navigate = useNavigate()
	const { t } = useI18n()
	const deleteMutation = useDeleteExamination()

	async function handleClick() {
		if (!window.confirm(t.examination.deleteConfirm)) return
		try {
			await deleteMutation.mutateAsync(examinationId)
			await navigate({ to: '/results' })
		} catch {
			// The button becomes clickable again and the error below explains what happened.
		}
	}

	return (
		<>
			<Button variant="outline" onClick={handleClick} disabled={deleteMutation.isPending}>
				<Trash2 /> {t.common.delete}
			</Button>
			{deleteMutation.isError && (
				<p role="alert" className="field-error">
					{t.errors.deleteFailed}
				</p>
			)}
		</>
	)
}
