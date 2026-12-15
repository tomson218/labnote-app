import { Badge } from '@/shared/ui/badge'
import type { ResultFlag } from '@/features/exams/types/exam-types'
import { useTranslation } from '@/features/language/hooks/use-translation'

// The single place to restyle flags across the app. Labels live in the translations (`flags`).
const flagClassNames: Record<ResultFlag, string> = {
	low: 'border-flag-low/40 bg-flag-low/15 text-flag-low',
	high: 'border-flag-high/40 bg-flag-high/15 text-flag-high',
	normal: 'border-flag-normal/30 bg-flag-normal/10 text-flag-normal',
	unknown: 'border-border bg-transparent text-flag-unknown',
}

type FlagBadgeProps = { flag: ResultFlag }

export function FlagBadge({ flag }: FlagBadgeProps) {
	const { text } = useTranslation()
	return (
		<Badge variant="outline" className={flagClassNames[flag]} data-flag={flag}>
			{text.flags[flag]}
		</Badge>
	)
}
