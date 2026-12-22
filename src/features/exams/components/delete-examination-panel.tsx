import type { Examination } from '@prisma/client'
import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/shared/ui/button'
import { useDeleteExamination } from '@/features/exams/api/mutations/delete-examination-mutation'
import { useTranslation } from '@/features/language/hooks/use-translation'

// A quiet red outline: clearly destructive without competing with the page's primary action.
const dangerButtonClassName =
	'border border-destructive/50 text-destructive hover:bg-destructive/15 hover:text-destructive'

type DeleteExaminationPanelProps = {
	examinationId: Examination['id']
	/** Runs after a successful delete, for example to leave the deleted examination's page. */
	onDeleted: () => Promise<void> | void
}

type DeleteConfirmationProps = {
	isPending: boolean
	onConfirm: () => void
	onCancel: () => void
}

/** Asked in place, in the page's language and theme: "Delete this examination for good?" Keep is focused. */
function DeleteConfirmation({ isPending, onConfirm, onCancel }: DeleteConfirmationProps) {
	const { text } = useTranslation()
	return (
		<div className="danger-confirm" role="group" aria-labelledby="delete-question">
			<p id="delete-question" className="font-medium">
				{text.examination.deleteQuestion}
			</p>
			<div className="actions">
				<Button variant="ghost" className={dangerButtonClassName} onClick={onConfirm} aria-disabled={isPending}>
					<Trash2 /> {isPending ? text.examination.deleting : text.examination.deleteYes}
				</Button>
				<Button variant="secondary" onClick={onCancel} autoFocus>
					{text.examination.deleteKeep}
				</Button>
			</div>
		</div>
	)
}

/** The end of the result page: deleting is possible but out of the way of reading. */
export function DeleteExaminationPanel({ examinationId, onDeleted }: DeleteExaminationPanelProps) {
	const { text } = useTranslation()
	const [isConfirming, setIsConfirming] = useState(false)
	const { mutateAsync: deleteExamination, isPending, isError } = useDeleteExamination()

	function handleDeleteStartClick() {
		setIsConfirming(true)
	}

	function handleDeleteCancelClick() {
		setIsConfirming(false)
	}

	async function handleDeleteConfirmClick() {
		if (isPending) return
		try {
			await deleteExamination(examinationId)
			await onDeleted()
		} catch {
			// The error below explains what happened; the question stays open to try again.
		}
	}

	return (
		<section className="danger-zone" aria-labelledby="delete-title">
			<h2 id="delete-title" className="danger-zone-title">
				{text.examination.deleteTitle}
			</h2>
			<p className="field-hint">{text.examination.deleteDescription}</p>
			{isConfirming ? (
				<DeleteConfirmation
					isPending={isPending}
					onConfirm={handleDeleteConfirmClick}
					onCancel={handleDeleteCancelClick}
				/>
			) : (
				<Button
					variant="ghost"
					className={`self-start ${dangerButtonClassName}`}
					onClick={handleDeleteStartClick}
				>
					<Trash2 /> {text.examination.deleteStart}
				</Button>
			)}
			{isError && (
				<p role="alert" className="field-error">
					{text.errors.deleteFailed}
				</p>
			)}
		</section>
	)
}
