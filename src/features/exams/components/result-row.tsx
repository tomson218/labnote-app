import type { ExamType, ResultValue } from '@prisma/client'
import { Link } from '@tanstack/react-router'
import { TableCell, TableRow } from '@/shared/ui/table'
import { PreviousValue } from '@/features/exams/components/previous-value'
import { RangeMeter } from '@/features/exams/components/range-meter'
import { ResultStatus } from '@/features/exams/components/result-status'
import { flagFor } from '@/features/exams/lib/flags'
import { formatRange } from '@/features/exams/lib/range'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { formatNumber } from '@/shared/lib/format'
import { useCatalogNames } from '@/features/exams/hooks/use-catalog-names'

type ResultRowProps = {
	result: ResultValue
	/** When given, the name links to the parameter's trend (not on the printable report). */
	examTypeId?: ExamType['id']
	/** The same parameter in the previous examination of this type, if it was measured then. */
	previous?: ResultValue['value']
}

type ParameterNameProps = { result: ResultValue; examTypeId?: ExamType['id'] }

function ParameterName({ result, examTypeId }: ParameterNameProps) {
	const { text } = useTranslation()
	const { parameterName } = useCatalogNames()
	return examTypeId ? (
		<Link className="result-link" to="/trends/$examTypeId" params={{ examTypeId }} hash={`parameter-${result.key}`}>
			{parameterName(result)}
			<span className="sr-only">{text.examination.seeTrend}</span>
		</Link>
	) : (
		<span className="result-label">{parameterName(result)}</span>
	)
}

export function ResultRow({ result, examTypeId, previous }: ResultRowProps) {
	const { language } = useTranslation()
	const { parameterDescription, unitName } = useCatalogNames()
	const { key, value, unit } = result
	const description = parameterDescription(key)
	return (
		<TableRow data-testid={`result-${key}`} data-flag={flagFor(result)} className="hover:bg-transparent">
			<TableCell className="result-name">
				<ParameterName result={result} examTypeId={examTypeId} />
				{description && <small className="result-description">{description}</small>}
			</TableCell>
			<TableCell className="result-value">
				<data value={value}>{formatNumber(value, language)}</data>{' '}
				<span className="result-unit">{unitName(unit)}</span>
				{previous !== undefined && <PreviousValue value={value} previous={previous} />}
			</TableCell>
			<TableCell className="result-status-cell">
				<ResultStatus result={result} />
			</TableCell>
			<TableCell className="result-norm">
				<span>{formatRange(result, language)}</span>
				<RangeMeter result={result} />
			</TableCell>
		</TableRow>
	)
}
