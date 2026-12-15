import { Badge } from '@/components/ui/badge'
import type { ResultFlag } from '@/features/exams/types/exam-types'
import { useI18n } from '@/features/i18n/hooks/use-i18n'

// The single place to restyle flags across the app. Labels live in the i18n messages (`flags`).
const flagClassNames: Record<ResultFlag, string> = {
	low: 'border-flag-low/40 bg-flag-low/15 text-flag-low',
	high: 'border-flag-high/40 bg-flag-high/15 text-flag-high',
	normal: 'border-flag-normal/30 bg-flag-normal/10 text-flag-normal',
	unknown: 'border-border bg-transparent text-flag-unknown',
}

type FlagBadgeProps = { flag: ResultFlag }

export function FlagBadge({ flag }: FlagBadgeProps) {
	const { t } = useI18n()
	return (
		<Badge variant="outline" className={flagClassNames[flag]} data-flag={flag}>
			{t.flags[flag]}
		</Badge>
	)
}
