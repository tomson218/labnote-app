import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useI18n } from '@/features/i18n/hooks/use-i18n'
import { useDeleteVisit } from '@/features/visits/queries/visit-mutations'

type DeleteVisitButtonProps = { visitId: string }

export function DeleteVisitButton({ visitId }: DeleteVisitButtonProps) {
	const { t } = useI18n()
	const deleteMutation = useDeleteVisit()

	async function handleClick() {
		if (!window.confirm(t.visits.deleteConfirm)) return
		try {
			await deleteMutation.mutateAsync(visitId)
		} catch {
			// The error below explains what happened.
		}
	}

	return (
		<>
			<Button variant="ghost" size="sm" onClick={handleClick} disabled={deleteMutation.isPending}>
				<Trash2 /> {t.common.delete}
			</Button>
			{deleteMutation.isError && (
				<p role="alert" className="field-error">
					{t.errors.visitDeleteFailed}
				</p>
			)}
		</>
	)
}
