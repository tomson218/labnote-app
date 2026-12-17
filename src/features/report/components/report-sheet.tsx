import type { User } from '@prisma/client'
import type { ExaminationListItem } from '@/features/exams/types/exam-types'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { ReportComparison } from '@/features/report/components/report-comparison'
import { ReportExamination } from '@/features/report/components/report-examination'
import { buildComparisons } from '@/features/report/lib/comparison'
import { ReportVisit } from '@/features/report/components/report-visit'
import type { VisitListItem } from '@/features/visits/types/visit-types'
import { formatDate } from '@/shared/lib/format'

type ReportSheetProps = {
	patientName: User['name']
	examinations: ExaminationListItem[]
	visit: VisitListItem | null
	generatedAt: Date
}

/** What lands on paper. Everything else on the page is hidden when printing. */
export function ReportSheet({ patientName, examinations, visit, generatedAt }: ReportSheetProps) {
	const { text, language } = useTranslation()
	const comparisons = buildComparisons(examinations)
	return (
		<article className="report-sheet" aria-label={text.report.sheetTitle}>
			<header className="flex flex-wrap items-end justify-between gap-4 border-b pb-4">
				<hgroup>
					<p className="eyebrow">labnote.</p>
					<h2 className="page-title text-4xl">{text.report.sheetTitle}</h2>
				</hgroup>
				<dl className="grid grid-cols-[auto_1fr] gap-x-4 text-sm">
					<dt className="text-muted-foreground">{text.report.patient}</dt>
					<dd>{patientName}</dd>
					<dt className="text-muted-foreground">{text.report.generated}</dt>
					<dd>
						<time dateTime={generatedAt.toISOString()}>{formatDate(generatedAt, language)}</time>
					</dd>
				</dl>
			</header>
			{visit && <ReportVisit visit={visit} />}
			{comparisons.map((comparison) => (
				<ReportComparison key={comparison.examType.id} comparison={comparison} />
			))}
			{examinations.map((examination) => (
				<ReportExamination key={examination.id} examination={examination} />
			))}
			<footer className="border-t pt-4 text-xs text-muted-foreground">{text.report.footer}</footer>
		</article>
	)
}
