import { useGeneralNorms } from '@/features/exams/hooks/use-general-norms'
import { ResultsTable } from '@/features/exams/components/results-table'
import type { ExaminationListItem } from '@/features/exams/types/exam-types'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { formatDate } from '@/shared/lib/format'
import { useCatalogNames } from '@/features/exams/hooks/use-catalog-names'

type ReportExaminationProps = { examination: ExaminationListItem }

export function ReportExamination({ examination }: ReportExaminationProps) {
	const { language } = useTranslation()
	const { examTypeName } = useCatalogNames()
	const { examType, takenAt, lab, results } = examination
	const generalNorms = useGeneralNorms(examType.id, results)
	return (
		<section className="report-section">
			<header>
				<h3 className="text-2xl">{examTypeName(examType)}</h3>
				<p className="text-sm text-muted-foreground">
					<time dateTime={takenAt.toISOString()}>{formatDate(takenAt, language)}</time>
					{lab && <span> · {lab}</span>}
				</p>
			</header>
			<ResultsTable results={results} generalNorms={generalNorms} showDescriptions={false} />
		</section>
	)
}
