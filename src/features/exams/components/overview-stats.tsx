import { StatCard } from '@/components/stat-card'
import { countAllOutOfRange, countExamTypes } from '@/features/exams/lib/overview'
import type { ExaminationListItem } from '@/features/exams/types/exam-types'

type OverviewStatsProps = { examinations: ExaminationListItem[] }

export function OverviewStats({ examinations }: OverviewStatsProps) {
	return (
		<section className="card-grid" aria-label="Summary">
			<StatCard value={examinations.length} label="Examinations" />
			<StatCard
				value={countAllOutOfRange(examinations)}
				label="Values out of range"
				valueClassName="text-flag-high"
			/>
			<StatCard value={countExamTypes(examinations)} label="Kinds of tests" />
		</section>
	)
}
