import { Link } from '@tanstack/react-router'
import type { ExaminationListItem } from '@/features/exams/types/exam-types'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { formatDate } from '@/shared/lib/format'
import { useCatalogNames } from '@/features/exams/hooks/use-catalog-names'

type LinkedExaminationsProps = { examinations: ExaminationListItem[] }

export function LinkedExaminations({ examinations }: LinkedExaminationsProps) {
	const { text, language } = useTranslation()
	const { examTypeName } = useCatalogNames()
	return (
		<section className="flex flex-col gap-2">
			<h4 className="stat-label">{text.visits.linkedExaminations}</h4>
			<ul className="flex flex-wrap gap-2">
				{examinations.map(({ id, examType, takenAt }) => (
					<li key={id}>
						<Link to="/results/$id" params={{ id }} className="nav-link bg-secondary/60">
							{examTypeName(examType)} ·{' '}
							<time dateTime={takenAt.toISOString()}>{formatDate(takenAt, language)}</time>
						</Link>
					</li>
				))}
			</ul>
		</section>
	)
}
