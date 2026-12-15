import { useI18n } from '@/features/i18n/hooks/use-i18n'
import type { VisitListItem } from '@/features/visits/types/visit-types'
import { formatDateTime } from '@/shared/lib/format'

type ReportVisitProps = { visit: VisitListItem }

export function ReportVisit({ visit }: ReportVisitProps) {
	const { t, locale } = useI18n()
	const { doctor, specialty, visitedAt, notes } = visit
	return (
		<section className="report-section">
			<h3 className="stat-label">{t.report.forVisit}</h3>
			<p>
				{doctor}
				{specialty && <span className="text-muted-foreground"> · {specialty}</span>}
				{' · '}
				<time dateTime={visitedAt.toISOString()}>{formatDateTime(visitedAt, locale)}</time>
			</p>
			{notes && <h3 className="stat-label">{t.report.questions}</h3>}
			{notes && <p className="whitespace-pre-line">{notes}</p>}
		</section>
	)
}
