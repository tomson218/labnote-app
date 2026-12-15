import type { ResultValue } from '@prisma/client'
import { TableCell, TableRow } from '@/components/ui/table'
import { FlagBadge } from '@/features/exams/components/flag-badge'
import { RangeMeter } from '@/features/exams/components/range-meter'
import { flagFor } from '@/features/exams/lib/flags'
import { formatRange } from '@/features/exams/lib/range'
import { formatNumber } from '@/lib/format'

type ResultRowProps = { result: ResultValue }

export function ResultRow({ result }: ResultRowProps) {
	const { key, name, value, unit } = result
	return (
		<TableRow data-testid={`result-${key}`}>
			<TableCell className="font-medium">{name}</TableCell>
			<TableCell className="num">
				<data value={value}>{formatNumber(value)}</data>
			</TableCell>
			<TableCell className="text-muted-foreground">{unit}</TableCell>
			<TableCell className="num text-muted-foreground">{formatRange(result)}</TableCell>
			<TableCell>
				<RangeMeter result={result} />
			</TableCell>
			<TableCell>
				<FlagBadge flag={flagFor(result)} />
			</TableCell>
		</TableRow>
	)
}
