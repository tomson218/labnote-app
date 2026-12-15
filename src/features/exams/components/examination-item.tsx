import { Link } from '@tanstack/react-router'
import { ChevronRight } from 'lucide-react'
import { Badge } from '@/shared/ui/badge'
import { countOutOfRange } from '@/features/exams/lib/flags'
import type { ExaminationListItem } from '@/features/exams/types/exam-types'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { formatDate } from '@/shared/lib/format'
import { useCatalogNames } from '@/features/exams/hooks/use-catalog-names'

type ExaminationItemProps = { examination: ExaminationListItem }

export function ExaminationItem({ examination }: ExaminationItemProps) {
	const { text, language } = useTranslation()
	const { examTypeName, categoryName } = useCatalogNames()
	const { id, examType, takenAt, lab, results } = examination
	const outOfRange = countOutOfRange(results)
	const allInRange = outOfRange === 0

	return (
		<li>
			<Link
				to="/results/$id"
				params={{ id }}
				className="group flex items-center gap-4 surface p-5 transition-colors hover:border-primary/40"
			>
				<article className="flex flex-1 flex-col gap-1">
					<p className="eyebrow">{categoryName(examType.category)}</p>
					<h3 className="text-2xl">{examTypeName(examType)}</h3>
					<p className="text-sm text-muted-foreground">
						<time dateTime={takenAt.toISOString()}>{formatDate(takenAt, language)}</time>
						{lab && <span> · {lab}</span>}
					</p>
				</article>
				{allInRange ? (
					<Badge variant="outline">{text.results.inRange(results.length)}</Badge>
				) : (
					<Badge className="bg-flag-high/15 text-flag-high">{text.results.outOfRange(outOfRange)}</Badge>
				)}
				<ChevronRight className="size-5 text-muted-foreground transition-transform group-hover:translate-x-1" />
			</Link>
		</li>
	)
}
