import type { Examination } from '@prisma/client'
import { Badge } from '@/shared/ui/badge'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { formatDate } from '@/shared/lib/format'

type ExaminationFactsProps = { examination: Pick<Examination, 'takenAt' | 'lab' | 'source'> }

export function ExaminationFacts({ examination }: ExaminationFactsProps) {
	const { text, language } = useTranslation()
	const { takenAt, lab, source } = examination
	return (
		<dl className="card-grid">
			<div className="stat">
				<dt className="stat-label">{text.examination.dateTaken}</dt>
				<dd className="text-2xl">
					<time dateTime={takenAt.toISOString()}>{formatDate(takenAt, language)}</time>
				</dd>
			</div>
			<div className="stat">
				<dt className="stat-label">{text.examination.laboratory}</dt>
				<dd className="text-2xl">{lab ?? text.common.noValue}</dd>
			</div>
			<div className="stat">
				<dt className="stat-label">{text.examination.source}</dt>
				<dd>
					<Badge variant="secondary">{text.sources[source]}</Badge>
				</dd>
			</div>
		</dl>
	)
}
