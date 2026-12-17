import { ExaminationItem } from '@/features/exams/components/examination-item'
import type { ExaminationListItem } from '@/features/exams/types/exam-types'
import { useTranslation } from '@/features/language/hooks/use-translation'

type ExaminationListProps = { examinations: ExaminationListItem[] }

export function ExaminationList({ examinations }: ExaminationListProps) {
	const { text } = useTranslation()
	return (
		<ul className="flex flex-col gap-3" aria-label={text.results.listLabel}>
			{examinations.map((examination) => (
				<ExaminationItem key={examination.id} examination={examination} />
			))}
		</ul>
	)
}
