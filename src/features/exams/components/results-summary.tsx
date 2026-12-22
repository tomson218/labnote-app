import type { ResultValue } from '@prisma/client'
import { useCatalogNames } from '@/features/exams/hooks/use-catalog-names'
import { deviationDescription } from '@/features/exams/lib/deviation'
import { isOutOfRange } from '@/features/exams/lib/flags'
import { hasRange } from '@/features/exams/lib/range'
import { useTranslation } from '@/features/language/hooks/use-translation'

type ResultsSummaryProps = { results: ResultValue[] }

/** More than this and the summary names a few, then counts the rest: the table below lists them all. */
const NAMED_LIMIT = 3

/** One line above the table: which values are outside the norm and by how much, or that all are within it. */
export function ResultsSummary({ results }: ResultsSummaryProps) {
	const { text, language } = useTranslation()
	const { parameterName } = useCatalogNames()
	const withRange = results.filter(hasRange)
	const outside = withRange.filter(isOutOfRange)
	const hasAnyRange = withRange.length > 0
	const named = outside.slice(0, NAMED_LIMIT)
	const rest = outside.length - named.length
	const more = rest > 0 ? [text.examination.summaryMore(rest)] : []
	const names = [
		...named.map((result) => `${parameterName(result)} (${deviationDescription(result, text, language)})`),
		...more,
	]
	const list = new Intl.ListFormat(language, { type: 'conjunction' }).format(names)
	const isAllWithin = outside.length === 0

	if (!hasAnyRange) return null
	return (
		<p className="results-summary" data-outside={!isAllWithin}>
			{isAllWithin
				? text.examination.allWithinNorm
				: `${text.examination.outsideNorm(outside.length, withRange.length)} ${list}.`}
		</p>
	)
}
