import type { ResultValue } from '@prisma/client'
import { TableCell, TableRow } from '@/shared/ui/table'
import { FlagBadge } from '@/features/exams/components/flag-badge'
import { RangeMeter } from '@/features/exams/components/range-meter'
import { flagFor } from '@/features/exams/lib/flags'
import { formatRange } from '@/features/exams/lib/range'
import { useI18n } from '@/features/i18n/hooks/use-i18n'
import { formatNumber } from '@/shared/lib/format'

type ResultRowProps = { result: ResultValue }

export function ResultRow({ result }: ResultRowProps) {
	const { locale } = useI18n()
	const { key, name, value, unit } = result
	return (
		<TableRow data-testid={`result-${key}`}>
			<TableCell className="font-medium">{name}</TableCell>
			<TableCell className="num">
				<data value={value}>{formatNumber(value, locale)}</data>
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
