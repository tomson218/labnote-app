import { isOutsideRange } from '@/features/exams/lib/flags'
import type { ExaminationListItem, ExamTypeWithParameters } from '@/features/exams/types/exam-types'
import { buildParameterTrends } from '@/features/trends/lib/parameter-trends'
import type { ParameterTrend, TrendGroup, TrendOutlook, WatchEntry } from '@/features/trends/types/trend-types'

export function outlookFor({ points, projection }: Pick<ParameterTrend, 'points' | 'projection'>): TrendOutlook {
	const latest = points.at(-1)
	if (latest && isOutsideRange(latest.flag)) return 'outOfRange'
	if (projection && isOutsideRange(projection.flag)) return 'leavingRange'
	return 'stable'
}

/** Trends for every kind of examination the user has done at least once. */
export function buildTrendGroups(examTypes: ExamTypeWithParameters[], examinations: ExaminationListItem[]) {
	return examTypes
		.map((examType) => {
			const ownExaminations = examinations.filter((examination) => examination.examType.id === examType.id)
			return {
				examType,
				trends: buildParameterTrends(examType.parameters, ownExaminations),
				examinationCount: ownExaminations.length,
			}
		})
		.filter(({ trends }) => trends.length > 0)
}

/** Parameters that are, or are about to be, below or above their range. */
export function buildWatchList(groups: TrendGroup[]): WatchEntry[] {
	return groups.flatMap(({ examType, trends }) =>
		trends
			.map((trend) => ({ examType, trend, outlook: outlookFor(trend) }))
			.filter(({ outlook }) => outlook !== 'stable'),
	)
}
