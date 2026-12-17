import type { ResultValue } from '@prisma/client'
import { FlagBadge } from '@/features/exams/components/flag-badge'
import { useTranslation } from '@/features/language/hooks/use-translation'
import type { TrendPoint } from '@/features/trends/types/trend-types'
import { formatNumber } from '@/shared/lib/format'

type TrendFigureProps = { label: string; point: TrendPoint; unit: ResultValue['unit'] }

export function TrendFigure({ label, point, unit }: TrendFigureProps) {
	const { language } = useTranslation()
	const { value, flag } = point
	return (
		<div className="flex flex-col gap-1">
			<dt className="stat-label">{label}</dt>
			<dd className="flex items-center gap-3">
				<data value={value} className="text-2xl">
					{formatNumber(value, language)}
				</data>
				<span className="text-sm text-muted-foreground">{unit}</span>
				<FlagBadge flag={flag} />
			</dd>
		</div>
	)
}
