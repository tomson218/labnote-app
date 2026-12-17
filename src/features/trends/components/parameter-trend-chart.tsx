import { CartesianGrid, ComposedChart, Line, ReferenceArea, ReferenceLine, Tooltip, XAxis, YAxis } from 'recharts'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { buildChartRows, chartScale } from '@/features/trends/lib/chart-rows'
import { TrendDot } from '@/features/trends/components/trend-dot'
import { TrendTooltip } from '@/features/trends/components/trend-tooltip'
import type { ParameterTrend } from '@/features/trends/types/trend-types'
import { formatDate, formatNumber } from '@/shared/lib/format'
import { useCatalogNames } from '@/features/exams/hooks/use-catalog-names'

type ParameterTrendChartProps = { trend: ParameterTrend }

const axisProps = { className: 'chart-axis', stroke: 'var(--chart-grid)', tick: { fill: 'var(--muted-foreground)' } }
const referenceLineProps = { stroke: 'var(--chart-reference)', strokeWidth: 1.5, strokeDasharray: '6 4' }
const chartMargin = { top: 16, right: 24, bottom: 8, left: 8 }

/**
 * One parameter over time: the reference range is a soft band with dashed limits,
 * the history is a solid line and the projection a dashed one.
 */
export function ParameterTrendChart({ trend }: ParameterTrendChartProps) {
	const { text, language } = useTranslation()
	const { parameterName } = useCatalogNames()
	const { refLow, refHigh } = trend
	const name = parameterName(trend)
	const { domain, ticks } = chartScale(trend)
	const [domainMin, domainMax] = domain
	const rows = buildChartRows(trend)

	function formatTick(time: number) {
		return formatDate(new Date(time), language)
	}

	function formatValue(value: number) {
		return formatNumber(value, language)
	}

	return (
		<figure className="chart-frame" aria-label={text.trends.chartLabel(name)}>
			<ComposedChart responsive data={rows} margin={chartMargin} className="size-full">
				<CartesianGrid vertical={false} stroke="var(--chart-grid)" />
				<XAxis
					{...axisProps}
					dataKey="time"
					type="number"
					scale="time"
					domain={['dataMin', 'dataMax']}
					tickFormatter={formatTick}
					// Keeps the first date clear of the lowest value label on the y-axis.
					tickMargin={12}
					padding={{ left: 24, right: 16 }}
				/>
				<YAxis {...axisProps} domain={domain} ticks={ticks} tickFormatter={formatValue} width={48} />
				<ReferenceArea
					y1={refLow ?? domainMin}
					y2={refHigh ?? domainMax}
					fill="var(--chart-band)"
					fillOpacity={0.1}
					ifOverflow="hidden"
				/>
				{refLow !== null && (
					<ReferenceLine
						{...referenceLineProps}
						y={refLow}
						label={{
							value: `${text.trends.referenceLow} ${formatValue(refLow)}`,
							position: 'insideBottomRight',
							fill: 'var(--muted-foreground)',
							fontSize: 11,
						}}
					/>
				)}
				{refHigh !== null && (
					<ReferenceLine
						{...referenceLineProps}
						y={refHigh}
						label={{
							value: `${text.trends.referenceHigh} ${formatValue(refHigh)}`,
							position: 'insideTopRight',
							fill: 'var(--muted-foreground)',
							fontSize: 11,
						}}
					/>
				)}
				<Tooltip
					cursor={{ stroke: 'var(--chart-reference)', strokeWidth: 1 }}
					content={({ active, payload }) => (
						<TrendTooltip active={active} payload={payload} unit={trend.unit} />
					)}
				/>
				<Line
					dataKey="projected"
					stroke="var(--chart-line)"
					strokeOpacity={0.6}
					strokeWidth={2}
					strokeDasharray="4 4"
					dot={TrendDot}
					activeDot={false}
					connectNulls={false}
					isAnimationActive={false}
				/>
				<Line
					dataKey="value"
					stroke="var(--chart-line)"
					strokeWidth={2}
					strokeLinecap="round"
					strokeLinejoin="round"
					dot={TrendDot}
					activeDot={false}
					connectNulls
					isAnimationActive={false}
				/>
			</ComposedChart>
		</figure>
	)
}
