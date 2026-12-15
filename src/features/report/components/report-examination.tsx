import { ResultsTable } from '@/features/exams/components/results-table'
import type { ExaminationListItem } from '@/features/exams/types/exam-types'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { formatDate } from '@/shared/lib/format'

type ReportExaminationProps = { examination: ExaminationListItem }

export function ReportExamination({ examination }: ReportExaminationProps) {
	const { language } = useTranslation()
	const { examType, takenAt, lab, results } = examination
	return (
		<section className="report-section">
			<header>
				<h3 className="text-2xl">{examType.name}</h3>
				<p className="text-sm text-muted-foreground">
					<time dateTime={takenAt.toISOString()}>{formatDate(takenAt, language)}</time>
					{lab && <span> · {lab}</span>}
				</p>
			</header>
			<ResultsTable results={results} />
		</section>
	)
}
