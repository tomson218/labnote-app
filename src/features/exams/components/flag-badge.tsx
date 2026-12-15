import { Badge } from '@/components/ui/badge'
import type { ResultFlag } from '@/features/exams/types/exam-types'

// The single place to restyle or rename flags across the app.
const flagStyles: Record<ResultFlag, { label: string; className: string }> = {
	low: { label: 'Low', className: 'border-flag-low/40 bg-flag-low/15 text-flag-low' },
	high: { label: 'High', className: 'border-flag-high/40 bg-flag-high/15 text-flag-high' },
	normal: { label: 'In range', className: 'border-flag-normal/30 bg-flag-normal/10 text-flag-normal' },
	unknown: { label: 'No range', className: 'border-border bg-transparent text-flag-unknown' },
}

type FlagBadgeProps = { flag: ResultFlag }

export function FlagBadge({ flag }: FlagBadgeProps) {
	const { label, className } = flagStyles[flag]
	return (
		<Badge variant="outline" className={className} data-flag={flag}>
			{label}
		</Badge>
	)
}
