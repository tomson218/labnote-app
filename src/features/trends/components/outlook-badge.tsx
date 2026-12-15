import { CircleCheck, TrendingUp, TriangleAlert, type LucideIcon } from 'lucide-react'
import { Badge } from '@/shared/ui/badge'
import { useTranslation } from '@/features/language/hooks/use-translation'
import type { TrendOutlook } from '@/features/trends/types/trend-types'

// Icon + label + colour, so the outlook never depends on colour alone.
const outlookStyles: Record<TrendOutlook, { icon: LucideIcon; className: string }> = {
	outOfRange: { icon: TriangleAlert, className: 'border-flag-high/40 bg-flag-high/15 text-flag-high' },
	leavingRange: { icon: TrendingUp, className: 'border-accent/40 bg-accent/10 text-accent' },
	stable: { icon: CircleCheck, className: 'border-flag-normal/30 bg-flag-normal/10 text-flag-normal' },
}

type OutlookBadgeProps = { outlook: TrendOutlook }

export function OutlookBadge({ outlook }: OutlookBadgeProps) {
	const { text } = useTranslation()
	const { icon: Icon, className } = outlookStyles[outlook]
	return (
		<Badge variant="outline" className={className} data-outlook={outlook}>
			<Icon /> {text.trends.outlook[outlook]}
		</Badge>
	)
}
