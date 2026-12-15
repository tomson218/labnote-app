import type { ExaminationListItem } from '@/features/exams/types/exam-types'
import { VisitCard } from '@/features/visits/components/visit-card'
import { linkedExaminationsOf } from '@/features/visits/lib/linked-examinations'
import type { VisitListItem } from '@/features/visits/types/visit-types'

type VisitSectionProps = {
	title: string
	visits: VisitListItem[]
	examinations: ExaminationListItem[]
}

export function VisitSection({ title, visits, examinations }: VisitSectionProps) {
	const hasVisits = visits.length > 0
	return (
		hasVisits && (
			<section className="flex flex-col gap-4">
				<h2 className="section-title">{title}</h2>
				<ul className="flex flex-col gap-4">
					{visits.map((visit) => (
						<li key={visit.id}>
							<VisitCard visit={visit} linkedExaminations={linkedExaminationsOf(visit, examinations)} />
						</li>
					))}
				</ul>
			</section>
		)
	)
}
