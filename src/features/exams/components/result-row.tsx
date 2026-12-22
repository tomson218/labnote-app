import type { ExamType, ResultValue } from '@prisma/client'
import { Link } from '@tanstack/react-router'
import { ChartLine } from 'lucide-react'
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
	previous?: ResultValue
	previousDate: string
	isGeneralNorm: boolean
	showDescription: boolean
}

type ParameterNameProps = { result: ResultValue; examTypeId?: ExamType['id'] }

function ParameterName({ result, examTypeId }: ParameterNameProps) {
	const { text } = useTranslation()
	const { parameterName } = useCatalogNames()
	return examTypeId ? (
		<Link className="result-link" to="/trends/$examTypeId" params={{ examTypeId }} hash={`parameter-${result.key}`}>
			{parameterName(result)}
			<ChartLine aria-hidden className="result-link-icon" />
			<span className="sr-only">{text.examination.seeTrend}</span>
		</Link>
	) : (
		<span className="result-label">{parameterName(result)}</span>
	)
}

type NormCellProps = { result: ResultValue; isGeneralNorm: boolean }

function NormCell({ result, isGeneralNorm }: NormCellProps) {
	const { text, language } = useTranslation()
	return (
		<TableCell role="cell" className="result-norm">
			{isGeneralNorm && <small className="norm-source">{text.examination.generalNorm}</small>}
			<span>{formatRange(result, language)}</span>
			<RangeMeter result={result} />
		</TableCell>
	)
}

export function ResultRow({
	result,
	examTypeId,
	previous,
	previousDate,
	isGeneralNorm,
	showDescription,
}: ResultRowProps) {
	const { language } = useTranslation()
	const { parameterDescription, unitName } = useCatalogNames()
	const { key, value, unit } = result
	const description = showDescription ? parameterDescription(key) : undefined
	return (
		<TableRow role="row" data-testid={`result-${key}`} data-flag={flagFor(result)} className="hover:bg-transparent">
			<TableCell role="cell" className="result-name">
				<ParameterName result={result} examTypeId={examTypeId} />
				{description && <small className="result-description">{description}</small>}
			</TableCell>
			<TableCell role="cell" className="result-value">
				<data value={value}>{formatNumber(value, language)}</data>{' '}
				<span className="result-unit">{unitName(unit)}</span>
				{previous && <PreviousValue current={result} previous={previous} date={previousDate} />}
			</TableCell>
			<TableCell role="cell" className="result-status-cell">
				<ResultStatus result={result} />
			</TableCell>
			<NormCell result={result} isGeneralNorm={isGeneralNorm} />
		</TableRow>
	)
}
