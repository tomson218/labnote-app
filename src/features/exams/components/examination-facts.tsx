import type { Examination } from '@prisma/client'
import { Badge } from '@/components/ui/badge'
import { formatDate } from '@/lib/format'

type ExaminationFactsProps = { examination: Pick<Examination, 'takenAt' | 'lab' | 'source'> }

const sourceLabels: Record<Examination['source'], string> = {
	MANUAL: 'Entered by hand',
	TEXT: 'Imported from text',
	IMAGE: 'Imported from photo',
}

export function ExaminationFacts({ examination }: ExaminationFactsProps) {
	const { takenAt, lab, source } = examination
	return (
		<dl className="card-grid">
			<div className="stat">
				<dt className="stat-label">Date taken</dt>
				<dd className="text-2xl">
					<time dateTime={takenAt.toISOString()}>{formatDate(takenAt)}</time>
				</dd>
			</div>
			<div className="stat">
				<dt className="stat-label">Laboratory</dt>
				<dd className="text-2xl">{lab ?? '—'}</dd>
			</div>
			<div className="stat">
				<dt className="stat-label">Source</dt>
				<dd>
					<Badge variant="secondary">{sourceLabels[source]}</Badge>
				</dd>
			</div>
		</dl>
	)
}
