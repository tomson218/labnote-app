import type { ResultValue } from '@prisma/client'
import { flagFor } from '@/features/exams/lib/flags'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { formatNumber } from '@/shared/lib/format'

type ComparisonValueProps = { result: ResultValue | null }

/** One measured value, coloured when out of range; a dash when it was not measured that day. */
export function ComparisonValue({ result }: ComparisonValueProps) {
	const { text, language } = useTranslation()
	if (!result) return <span className="text-muted-foreground">—</span>

	const flag = flagFor(result)
	return (
		<data value={result.value} className="comparison-value" data-flag={flag} title={text.flags[flag]}>
			{formatNumber(result.value, language)}
		</data>
	)
}
