import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { examinationWith, glucoseExamType, risingGlucoseTrend } from '@tests/setup/fixtures'
import { renderWithProviders } from '@tests/setup/render'
import { ParameterTrendCard } from '@/features/trends/components/parameter-trend-card'
import { TrendDot } from '@/features/trends/components/trend-dot'
import { TrendGroupCard } from '@/features/trends/components/trend-group-card'
import { TrendTooltip } from '@/features/trends/components/trend-tooltip'
import { WatchList } from '@/features/trends/components/watch-list'
import { buildTrendGroups, buildWatchList } from '@/features/trends/lib/trend-outlook'
import type { TrendChartRow } from '@/features/trends/types/trend-types'

function chartRow(overrides: Partial<TrendChartRow> = {}): TrendChartRow {
	return {
		time: Date.parse('2026-01-01'),
		value: 80,
		projected: null,
		isProjection: false,
		flag: 'normal',
		...overrides,
	}
}

describe('buildTrendGroups and buildWatchList', () => {
	const examinations = [
		examinationWith(80, { id: '1'.repeat(24), takenAt: new Date('2026-01-01') }),
		examinationWith(90, { id: '2'.repeat(24), takenAt: new Date('2026-01-31') }),
		examinationWith(98, { id: '3'.repeat(24), takenAt: new Date('2026-03-02') }),
	]

	it('groups trends by kind of examination and skips kinds never done', () => {
		const unused = { ...glucoseExamType, id: 'd'.repeat(24) }
		const groups = buildTrendGroups([glucoseExamType, unused], examinations)
		expect(groups).toHaveLength(1)
		expect(groups[0]?.examinationCount).toBe(3)
	})

	it('watches parameters heading out of range', () => {
		const [entry] = buildWatchList(buildTrendGroups([glucoseExamType], examinations))
		expect(entry?.outlook).toBe('leavingRange')
		expect(entry?.trend.key).toBe('GLU')
	})
})

describe('<ParameterTrendCard />', () => {
	it('shows the latest and the projected value, the outlook and a table', async () => {
		await renderWithProviders(<ParameterTrendCard trend={risingGlucoseTrend} />)
		const card = within(screen.getByTestId('trend-GLU'))
		expect(card.getByText('Latest')).toBeInTheDocument()
		expect(card.getByText('Next (projected)')).toBeInTheDocument()
		expect(card.getByText('Heading outside the norm')).toBeInTheDocument()
		expect(card.getByRole('figure', { name: 'Glucose over time' })).toBeInTheDocument()
		expect(card.getAllByRole('row')).toHaveLength(5)
	})

	it('explains why there is no projection yet', async () => {
		const short = { ...risingGlucoseTrend, refLow: null, refHigh: null, projection: null }
		await renderWithProviders(<ParameterTrendCard trend={short} />)
		expect(screen.getByText('A projection needs at least 3 results.')).toBeInTheDocument()
	})
})

describe('<WatchList />', () => {
	it('says when nothing needs attention', async () => {
		await renderWithProviders(<WatchList items={[]} />)
		expect(screen.getByText('Nothing is outside the norm or heading out of it. Nice.')).toBeInTheDocument()
	})

	it('links each watched parameter to its trends', async () => {
		const item = { examType: glucoseExamType, trend: risingGlucoseTrend, outlook: 'outOfRange' as const }
		await renderWithProviders(<WatchList items={[item]} />, { language: 'pl' })
		const link = screen.getByRole('link', { name: /Glukoza/ })
		expect(link).toHaveAttribute('href', `/trends/${glucoseExamType.id}`)
		expect(link).toHaveTextContent('98 mg/dl')
	})
})

describe('<TrendGroupCard />', () => {
	it('counts examinations and parameters', async () => {
		const group = { examType: glucoseExamType, trends: [risingGlucoseTrend], examinationCount: 3 }
		await renderWithProviders(<TrendGroupCard group={group} />)
		expect(screen.getByText('3 examinations · 1 parameter')).toBeInTheDocument()
		expect(screen.getByRole('link', { name: 'See trends' })).toHaveAttribute(
			'href',
			`/trends/${glucoseExamType.id}`,
		)
	})
})

describe('<TrendTooltip />', () => {
	it('stays hidden while not hovering', () => {
		const { container } = render(<TrendTooltip active={false} payload={[]} unit="mg/dl" />)
		expect(container).toBeEmptyDOMElement()
	})

	it('shows the value, the date and its meaning', () => {
		const payload = [{ payload: chartRow({ value: 120, flag: 'high' }) }]
		render(<TrendTooltip active payload={payload as never} unit="mg/dl" />)
		expect(screen.getByText('120 mg/dl')).toBeInTheDocument()
		expect(screen.getByText('High')).toBeInTheDocument()
	})

	it('labels a projected point', () => {
		const payload = [{ payload: chartRow({ value: null, projected: 104, isProjection: true }) }]
		render(<TrendTooltip active payload={payload as never} unit="mg/dl" />)
		expect(screen.getByText('Projected')).toBeInTheDocument()
	})
})

describe('<TrendDot />', () => {
	function renderDot(row: TrendChartRow, cx: number | null = 10) {
		const props = { cx, cy: 20, payload: row, value: row.value ?? row.projected } as never
		return render(<svg>{TrendDot(props)}</svg>).container
	}

	it('draws a triangle up for high and down for low values', () => {
		expect(
			renderDot(chartRow({ flag: 'high' }))
				.querySelector('path')
				?.getAttribute('d'),
		).toContain('M 10 14')
		expect(
			renderDot(chartRow({ flag: 'low' }))
				.querySelector('path')
				?.getAttribute('d'),
		).toContain('M 10 26')
	})

	it('draws a circle for normal and projected values', () => {
		expect(renderDot(chartRow()).querySelector('circle')).toBeInTheDocument()
		expect(renderDot(chartRow({ isProjection: true })).querySelector('circle')).toHaveClass('fill-card')
	})

	it('draws nothing without a position', () => {
		expect(renderDot(chartRow(), null).querySelector('circle')).toBeNull()
	})
})
