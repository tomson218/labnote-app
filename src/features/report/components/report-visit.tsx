import { useTranslation } from '@/features/language/hooks/use-translation'
import type { VisitListItem } from '@/features/visits/types/visit-types'
import { formatDateTime } from '@/shared/lib/format'

type ReportVisitProps = { visit: VisitListItem }

export function ReportVisit({ visit }: ReportVisitProps) {
	const { text, language } = useTranslation()
	const { doctor, specialty, visitedAt, notes } = visit
	return (
		<section className="report-section">
			<h3 className="stat-label">{text.report.forVisit}</h3>
			<p>
				{doctor}
				{specialty && <span className="text-muted-foreground"> · {specialty}</span>}
				{' · '}
				<time dateTime={visitedAt.toISOString()}>{formatDateTime(visitedAt, language)}</time>
			</p>
			{notes && <h3 className="stat-label">{text.report.questions}</h3>}
			{notes && <p className="whitespace-pre-line">{notes}</p>}
		</section>
	)
}
