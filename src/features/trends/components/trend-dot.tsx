import type { DotItemDotProps } from 'recharts'
import type { TrendChartRow } from '@/features/trends/types/trend-types'

const DOT_RADIUS = 4
const TRIANGLE_SIZE = 6

/** ▲ for high, ▼ for low: the shape tells the flag even without colour. */
function trianglePath(cx: number, cy: number, pointsUp: boolean) {
	const tip = pointsUp ? cy - TRIANGLE_SIZE : cy + TRIANGLE_SIZE
	const base = pointsUp ? cy + TRIANGLE_SIZE * 0.7 : cy - TRIANGLE_SIZE * 0.7
	return `M ${cx} ${tip} L ${cx + TRIANGLE_SIZE} ${base} L ${cx - TRIANGLE_SIZE} ${base} Z`
}

type MarkerProps = { cx: number; cy: number; row: TrendChartRow }

function Marker({ cx, cy, row }: MarkerProps) {
	if (row.isProjection) {
		return <circle cx={cx} cy={cy} r={DOT_RADIUS} className="fill-card stroke-(--chart-line)" strokeWidth={2} />
	}
	if (row.flag === 'high') {
		return <path d={trianglePath(cx, cy, true)} className="fill-(--chart-high) stroke-card" strokeWidth={2} />
	}
	if (row.flag === 'low') {
		return <path d={trianglePath(cx, cy, false)} className="fill-(--chart-low) stroke-card" strokeWidth={2} />
	}
	return <circle cx={cx} cy={cy} r={DOT_RADIUS} className="fill-(--chart-line) stroke-card" strokeWidth={2} />
}

/** Recharts calls this for every row; rows without a value on this line draw nothing. */
export function TrendDot({ cx, cy, payload, value }: DotItemDotProps) {
	const row: TrendChartRow = payload
	const hasPosition = typeof cx === 'number' && typeof cy === 'number' && value !== null
	return <g>{hasPosition && <Marker cx={Number(cx)} cy={Number(cy)} row={row} />}</g>
}
