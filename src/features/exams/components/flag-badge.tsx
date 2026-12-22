import { ArrowDown, ArrowUp } from 'lucide-react'
import { Badge } from '@/shared/ui/badge'
import type { ResultFlag } from '@/features/exams/types/exam-types'
import { useTranslation } from '@/features/language/hooks/use-translation'

// The single place to restyle flags across the app. Labels live in the translations (`flags`).
// Low and high speak (colour, arrow and word); a value within the norm stays quiet.
const flagClassNames: Record<ResultFlag, string> = {
	low: 'border-flag-low/40 bg-flag-low/15 text-flag-low',
	high: 'border-flag-high/40 bg-flag-high/15 text-flag-high',
	normal: 'border-transparent bg-transparent px-0 text-muted-foreground',
	unknown: 'border-border bg-transparent text-flag-unknown',
}

const flagIcons: Partial<Record<ResultFlag, typeof ArrowUp>> = { low: ArrowDown, high: ArrowUp }

type FlagBadgeProps = { flag: ResultFlag }

export function FlagBadge({ flag }: FlagBadgeProps) {
	const { text } = useTranslation()
	const Icon = flagIcons[flag]
	return (
		<Badge variant="outline" className={`text-sm ${flagClassNames[flag]}`} data-flag={flag}>
			{Icon && <Icon aria-hidden />}
			{text.flags[flag]}
		</Badge>
	)
}
