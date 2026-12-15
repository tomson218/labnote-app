import { useNavigate } from '@tanstack/react-router'
import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { removeExamination } from '@/features/exams/server/examination-functions'

type DeleteExaminationButtonProps = { examinationId: string }

function confirmDelete() {
	return window.confirm('Delete this examination? This cannot be undone.')
}

export function DeleteExaminationButton({ examinationId }: DeleteExaminationButtonProps) {
	const navigate = useNavigate()
	const [isDeleting, setIsDeleting] = useState(false)

	async function handleClick() {
		if (!confirmDelete()) return
		setIsDeleting(true)
		try {
			await removeExamination({ data: examinationId })
			await navigate({ to: '/results' })
		} catch {
			setIsDeleting(false)
		}
	}

	return (
		<Button variant="outline" onClick={handleClick} disabled={isDeleting}>
			<Trash2 /> Delete
		</Button>
	)
}
