import type { ResultValue } from '@prisma/client'
import { TableCell, TableRow } from '@/shared/ui/table'
import { FlagBadge } from '@/features/exams/components/flag-badge'
import { RangeDeviation } from '@/features/exams/components/range-deviation'
import { RangeMeter } from '@/features/exams/components/range-meter'
import { flagFor } from '@/features/exams/lib/flags'
import { formatRange } from '@/features/exams/lib/range'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { formatNumber } from '@/shared/lib/format'

type ResultRowProps = { result: ResultValue }

export function ResultRow({ result }: ResultRowProps) {
	const { language } = useTranslation()
	const { key, name, value, unit } = result
	return (
		<TableRow data-testid={`result-${key}`}>
			<TableCell className="font-medium">{name}</TableCell>
			<TableCell className="num">
				<data value={value}>{formatNumber(value, language)}</data>
			</TableCell>
			<TableCell className="text-muted-foreground">{unit}</TableCell>
			<TableCell className="num text-muted-foreground">{formatRange(result)}</TableCell>
			<TableCell>
				<RangeMeter result={result} />
			</TableCell>
			<TableCell>
				<FlagBadge flag={flagFor(result)} />
			</TableCell>
			<TableCell>
				<RangeDeviation result={result} />
			</TableCell>
		</TableRow>
	)
}
