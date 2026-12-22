import type { ExamType, ResultValue } from '@prisma/client'
import { Link } from '@tanstack/react-router'
import { TableCell, TableRow } from '@/shared/ui/table'
import { RangeMeter } from '@/features/exams/components/range-meter'
import { ResultStatus } from '@/features/exams/components/result-status'
import { flagFor } from '@/features/exams/lib/flags'
import { formatRange } from '@/features/exams/lib/range'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { formatNumber } from '@/shared/lib/format'
import { useCatalogNames } from '@/features/exams/hooks/use-catalog-names'

type ResultRowProps = { result: ResultValue; examTypeId?: ExamType['id'] }

export function ResultRow({ result, examTypeId }: ResultRowProps) {
	const { language } = useTranslation()
	const { parameterName, parameterDescription, unitName } = useCatalogNames()
	const { key, value, unit } = result
	const description = parameterDescription(key)
	return (
		<TableRow data-testid={`result-${key}`} data-flag={flagFor(result)} className="hover:bg-transparent">
			<TableCell className="result-name">
				{examTypeId ? (
					<Link
						className="result-link"
						to="/trends/$examTypeId"
						params={{ examTypeId }}
						hash={`parameter-${key}`}
					>
						{parameterName(result)}
					</Link>
				) : (
					<span className="result-link">{parameterName(result)}</span>
				)}
				{description && <small className="result-description">{description}</small>}
			</TableCell>
			<TableCell className="result-value">
				<data value={value}>{formatNumber(value, language)}</data>{' '}
				<span className="result-unit">{unitName(unit)}</span>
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
