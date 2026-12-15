import { Link } from '@tanstack/react-router'
import { ChevronRight } from 'lucide-react'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { OutlookBadge } from '@/features/trends/components/outlook-badge'
import type { WatchEntry } from '@/features/trends/types/trend-types'
import { formatNumber } from '@/shared/lib/format'
import { useCatalogNames } from '@/features/exams/hooks/use-catalog-names'

type WatchItemProps = { item: WatchEntry }

export function WatchItem({ item }: WatchItemProps) {
	const { language } = useTranslation()
	const { examTypeName, parameterName } = useCatalogNames()
	const { examType, trend, outlook } = item
	const latest = trend.points.at(-1)

	return (
		<li>
			<Link
				to="/trends/$examTypeId"
				params={{ examTypeId: examType.id }}
				className="group flex items-center gap-4 surface p-5 transition-colors hover:border-primary/40"
			>
				<article className="flex flex-1 flex-col gap-1">
					<p className="eyebrow">{examTypeName(examType)}</p>
					<h3 className="text-2xl">{parameterName(trend)}</h3>
					{latest && (
						<p className="text-sm text-muted-foreground tabular-nums">
							{formatNumber(latest.value, language)} {trend.unit}
						</p>
					)}
				</article>
				<OutlookBadge outlook={outlook} />
				<ChevronRight className="size-5 text-muted-foreground transition-transform group-hover:translate-x-1" />
			</Link>
		</li>
	)
}
