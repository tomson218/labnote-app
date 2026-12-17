import { Link } from '@tanstack/react-router'
import { Pencil, Printer } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import type { ExaminationListItem } from '@/features/exams/types/exam-types'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { DeleteVisitButton } from '@/features/visits/components/delete-visit-button'
import { LinkedExaminations } from '@/features/visits/components/linked-examinations'
import { specialtyName } from '@/features/visits/lib/specialties'
import type { VisitListItem } from '@/features/visits/types/visit-types'
import { formatDateTime } from '@/shared/lib/format'

type VisitCardProps = { visit: VisitListItem; linkedExaminations: ExaminationListItem[] }

export function VisitCard({ visit, linkedExaminations }: VisitCardProps) {
	const { text, language } = useTranslation()
	const { id, visitedAt, doctor, specialty, notes, examinationIds } = visit
	const hasLinkedExaminations = linkedExaminations.length > 0

	return (
		<article className="visit-card" data-testid="visit-card">
			<header className="flex flex-wrap items-start justify-between gap-3">
				<hgroup className="flex flex-col gap-1">
					<p className="eyebrow">
						<time dateTime={visitedAt.toISOString()}>{formatDateTime(visitedAt, language)}</time>
					</p>
					<h3 className="text-2xl">{doctor}</h3>
					{specialty && <p className="text-sm text-muted-foreground">{specialtyName(text, specialty)}</p>}
				</hgroup>
				<nav className="flex flex-wrap gap-1" aria-label={doctor}>
					<Button asChild variant="ghost" size="sm">
						<Link to="/report" search={{ ids: examinationIds, visit: id }}>
							<Printer /> {text.report.printForVisit}
						</Link>
					</Button>
					<Button asChild variant="ghost" size="sm">
						<Link to="/visits/$id" params={{ id }}>
							<Pencil /> {text.visits.edit}
						</Link>
					</Button>
					<DeleteVisitButton visitId={id} />
				</nav>
			</header>
			{notes && <p className="whitespace-pre-line text-muted-foreground">{notes}</p>}
			{hasLinkedExaminations && <LinkedExaminations examinations={linkedExaminations} />}
		</article>
	)
}
