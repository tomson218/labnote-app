import type { Examination } from '@prisma/client'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { formatDate } from '@/shared/lib/format'

type ExaminationFactsProps = { examination: Pick<Examination, 'takenAt' | 'lab' | 'source'> }

/**
 * The line under the title: the date first and brightest (it tells one result of a kind from another), then
 * the lab and the source. The labels are for screen readers.
 */
export function ExaminationFacts({ examination }: ExaminationFactsProps) {
	const { text, language } = useTranslation()
	const { takenAt, lab, source } = examination
	return (
		<dl className="facts-line" aria-label={text.examination.factsLabel}>
			<div className="facts-primary">
				<dt className="sr-only">{text.examination.dateTaken}</dt>
				<dd>
					<time dateTime={takenAt.toISOString()}>{formatDate(takenAt, language)}</time>
				</dd>
			</div>
			{lab && (
				<div>
					<dt className="sr-only">{text.examination.laboratory}</dt>
					<dd>{lab}</dd>
				</div>
			)}
			<div>
				<dt className="sr-only">{text.examination.source}</dt>
				<dd>{text.sources[source]}</dd>
			</div>
		</dl>
	)
}
