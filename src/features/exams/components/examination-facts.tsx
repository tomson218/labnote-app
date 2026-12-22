import type { Examination, ExamType } from '@prisma/client'
import { useCatalogNames } from '@/features/exams/hooks/use-catalog-names'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { formatDate } from '@/shared/lib/format'

type ExaminationFactsProps = {
	examination: Pick<Examination, 'takenAt' | 'lab' | 'source'> & { examType: Pick<ExamType, 'category'> }
}

/** One quiet line under the title: category · date · lab · source. The labels are for screen readers. */
export function ExaminationFacts({ examination }: ExaminationFactsProps) {
	const { text, language } = useTranslation()
	const { categoryName } = useCatalogNames()
	const { takenAt, lab, source, examType } = examination
	return (
		<dl className="facts-line" aria-label={text.examination.factsLabel}>
			<div>
				<dt className="sr-only">{text.examination.category}</dt>
				<dd>{categoryName(examType.category)}</dd>
			</div>
			<div>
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
