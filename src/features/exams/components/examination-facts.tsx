import type { Examination } from '@prisma/client'
import { Badge } from '@/shared/ui/badge'
import { useI18n } from '@/features/i18n/hooks/use-i18n'
import { formatDate } from '@/shared/lib/format'

type ExaminationFactsProps = { examination: Pick<Examination, 'takenAt' | 'lab' | 'source'> }

export function ExaminationFacts({ examination }: ExaminationFactsProps) {
	const { t, locale } = useI18n()
	const { takenAt, lab, source } = examination
	return (
		<dl className="card-grid">
			<div className="stat">
				<dt className="stat-label">{t.examination.dateTaken}</dt>
				<dd className="text-2xl">
					<time dateTime={takenAt.toISOString()}>{formatDate(takenAt, locale)}</time>
				</dd>
			</div>
			<div className="stat">
				<dt className="stat-label">{t.examination.laboratory}</dt>
				<dd className="text-2xl">{lab ?? t.common.noValue}</dd>
			</div>
			<div className="stat">
				<dt className="stat-label">{t.examination.source}</dt>
				<dd>
					<Badge variant="secondary">{t.sources[source]}</Badge>
				</dd>
			</div>
		</dl>
	)
}
