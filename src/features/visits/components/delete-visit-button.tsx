import type { DoctorVisit } from '@prisma/client'
import { Trash2 } from 'lucide-react'
import type { ComponentProps } from 'react'
import { Button } from '@/shared/ui/button'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { useDeleteVisit } from '@/features/visits/api/mutations/delete-visit-mutation'

type DeleteVisitButtonProps = {
	visitId: DoctorVisit['id']
	/** Runs after a successful delete, for example to leave the deleted visit's page. */
	onDeleted?: () => Promise<void> | void
	variant?: ComponentProps<typeof Button>['variant']
}

export function DeleteVisitButton({ visitId, onDeleted, variant = 'ghost' }: DeleteVisitButtonProps) {
	const { text } = useTranslation()
	const { mutateAsync: deleteVisit, isPending, isError } = useDeleteVisit()

	async function handleDeleteVisitClick() {
		if (!window.confirm(text.visits.deleteConfirm)) return
		try {
			await deleteVisit(visitId)
			await onDeleted?.()
		} catch {
			// The error below explains what happened.
		}
	}

	return (
		<>
			<Button variant={variant} size="sm" onClick={handleDeleteVisitClick} disabled={isPending}>
				<Trash2 /> {text.common.delete}
			</Button>
			{isError && (
				<p role="alert" className="field-error">
					{text.errors.visitDeleteFailed}
				</p>
			)}
		</>
	)
}
