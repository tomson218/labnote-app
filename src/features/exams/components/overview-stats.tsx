import { StatCard } from '@/shared/components/stat-card'
import { countAllOutOfRange, countExamTypes } from '@/features/exams/lib/overview'
import type { ExaminationListItem } from '@/features/exams/types/exam-types'
import { useTranslation } from '@/features/language/hooks/use-translation'

type OverviewStatsProps = { examinations: ExaminationListItem[] }

export function OverviewStats({ examinations }: OverviewStatsProps) {
	const { text } = useTranslation()
	return (
		<section className="card-grid" aria-label={text.overview.summary}>
			<StatCard value={examinations.length} label={text.overview.examinations} />
			<StatCard
				value={countAllOutOfRange(examinations)}
				label={text.overview.outOfRange}
				valueClassName="text-flag-high"
			/>
			<StatCard value={countExamTypes(examinations)} label={text.overview.kindsOfTests} />
		</section>
	)
}
