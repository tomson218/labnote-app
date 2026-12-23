import type { Examination } from '@prisma/client'
import { Link } from '@tanstack/react-router'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { formatDate } from '@/shared/lib/format'

type Neighbour = Pick<Examination, 'id' | 'takenAt'>

type ExaminationNeighboursProps = { earlier?: Neighbour; later?: Neighbour }

/** Step to the previous or next result of the same examination without going back to the list. */
export function ExaminationNeighbours({ earlier, later }: ExaminationNeighboursProps) {
	const { text, language } = useTranslation()
	if (!earlier && !later) return null
	return (
		<nav className="examination-neighbours" aria-label={text.examination.neighbours}>
			{earlier && (
				<Link className="neighbour-link" to="/results/$id" params={{ id: earlier.id }}>
					<ChevronLeft aria-hidden className="size-4" />
					{text.examination.earlier}: {formatDate(earlier.takenAt, language)}
				</Link>
			)}
			{later && (
				<Link className="neighbour-link" to="/results/$id" params={{ id: later.id }}>
					{text.examination.later}: {formatDate(later.takenAt, language)}
					<ChevronRight aria-hidden className="size-4" />
				</Link>
			)}
		</nav>
	)
}
