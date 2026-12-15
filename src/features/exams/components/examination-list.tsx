import { ExaminationItem } from '@/features/exams/components/examination-item'
import type { ExaminationListItem } from '@/features/exams/types/exam-types'

type ExaminationListProps = { examinations: ExaminationListItem[] }

export function ExaminationList({ examinations }: ExaminationListProps) {
	return (
		<ul className="flex flex-col gap-3" aria-label="Examinations">
			{examinations.map((examination) => (
				<ExaminationItem key={examination.id} examination={examination} />
			))}
		</ul>
	)
}
