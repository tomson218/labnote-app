import type { DoctorVisit } from '@prisma/client'
import { Trash2 } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { useDeleteVisit } from '@/features/visits/api/mutations/delete-visit-mutation'

type DeleteVisitButtonProps = { visitId: DoctorVisit['id'] }

export function DeleteVisitButton({ visitId }: DeleteVisitButtonProps) {
	const { text } = useTranslation()
	const { mutateAsync: deleteVisit, isPending, isError } = useDeleteVisit()

	async function handleClick() {
		if (!window.confirm(text.visits.deleteConfirm)) return
		try {
			await deleteVisit(visitId)
		} catch {
			// The error below explains what happened.
		}
	}

	return (
		<>
			<Button variant="ghost" size="sm" onClick={handleClick} disabled={isPending}>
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
