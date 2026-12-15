import { Link } from '@tanstack/react-router'
import { ChevronRight } from 'lucide-react'
import { Badge } from '@/shared/ui/badge'
import { countOutOfRange } from '@/features/exams/lib/flags'
import type { ExaminationListItem } from '@/features/exams/types/exam-types'
import { useI18n } from '@/features/i18n/hooks/use-i18n'
import { formatDate } from '@/shared/lib/format'

type ExaminationItemProps = { examination: ExaminationListItem }

export function ExaminationItem({ examination }: ExaminationItemProps) {
	const { t, locale } = useI18n()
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
					<p className="eyebrow">{examType.category}</p>
					<h3 className="text-2xl">{examType.name}</h3>
					<p className="text-sm text-muted-foreground">
						<time dateTime={takenAt.toISOString()}>{formatDate(takenAt, locale)}</time>
						{lab && <span> · {lab}</span>}
					</p>
				</article>
				{allInRange ? (
					<Badge variant="outline">{t.results.inRange(results.length)}</Badge>
				) : (
					<Badge className="bg-flag-high/15 text-flag-high">{t.results.outOfRange(outOfRange)}</Badge>
				)}
				<ChevronRight className="size-5 text-muted-foreground transition-transform group-hover:translate-x-1" />
			</Link>
		</li>
	)
}
