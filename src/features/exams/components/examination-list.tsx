import { ExaminationItem } from '@/features/exams/components/examination-item'
import type { ExaminationListItem } from '@/features/exams/types/exam-types'
import { useI18n } from '@/features/i18n/hooks/use-i18n'

type ExaminationListProps = { examinations: ExaminationListItem[] }

export function ExaminationList({ examinations }: ExaminationListProps) {
	const { t } = useI18n()
	return (
		<ul className="flex flex-col gap-3" aria-label={t.results.listLabel}>
			{examinations.map((examination) => (
				<ExaminationItem key={examination.id} examination={examination} />
			))}
		</ul>
	)
}
