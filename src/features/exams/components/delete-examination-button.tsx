import { useNavigate } from '@tanstack/react-router'
import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useDeleteExamination } from '@/features/exams/queries/examination-mutations'

type DeleteExaminationButtonProps = { examinationId: string }

function confirmDelete() {
	return window.confirm('Delete this examination? This cannot be undone.')
}

export function DeleteExaminationButton({ examinationId }: DeleteExaminationButtonProps) {
	const navigate = useNavigate()
	const deleteMutation = useDeleteExamination()

	async function handleClick() {
		if (!confirmDelete()) return
		try {
			await deleteMutation.mutateAsync(examinationId)
			await navigate({ to: '/results' })
		} catch {
			// The button becomes clickable again; the error is shown by the mutation state.
		}
	}

	return (
		<Button variant="outline" onClick={handleClick} disabled={deleteMutation.isPending}>
			<Trash2 /> Delete
		</Button>
	)
}
