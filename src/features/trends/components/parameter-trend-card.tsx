import { useTranslation } from '@/features/language/hooks/use-translation'
import { OutlookBadge } from '@/features/trends/components/outlook-badge'
import { ParameterTrendChart } from '@/features/trends/components/parameter-trend-chart'
import { TrendFigure } from '@/features/trends/components/trend-figure'
import { TrendTable } from '@/features/trends/components/trend-table'
import { MIN_POINTS_FOR_PROJECTION } from '@/features/trends/lib/projection'
import { outlookFor } from '@/features/trends/lib/trend-outlook'
import type { ParameterTrend } from '@/features/trends/types/trend-types'
import { useCatalogNames } from '@/features/exams/hooks/use-catalog-names'

type ParameterTrendCardProps = { trend: ParameterTrend }

export function ParameterTrendCard({ trend }: ParameterTrendCardProps) {
	const { text } = useTranslation()
	const { parameterName } = useCatalogNames()
	const { key, unit, points, projection } = trend
	const latest = points.at(-1)

	return (
		<article className="trend-card" id={`parameter-${key}`} data-testid={`trend-${key}`}>
			<header className="flex flex-wrap items-center justify-between gap-3">
				<h2 className="section-title">{parameterName(trend)}</h2>
				<OutlookBadge outlook={outlookFor(trend)} />
			</header>
			<dl className="trend-figures">
				{latest && <TrendFigure label={text.trends.latest} point={latest} unit={unit} />}
				{projection && <TrendFigure label={text.trends.next} point={projection} unit={unit} />}
			</dl>
			{!projection && <p className="field-hint">{text.trends.needsMoreResults(MIN_POINTS_FOR_PROJECTION)}</p>}
			<ParameterTrendChart trend={trend} />
			<TrendTable trend={trend} />
		</article>
	)
}
