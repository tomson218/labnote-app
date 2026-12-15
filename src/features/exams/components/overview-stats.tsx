import { StatCard } from '@/shared/components/stat-card'
import { countAllOutOfRange, countExamTypes } from '@/features/exams/lib/overview'
import type { ExaminationListItem } from '@/features/exams/types/exam-types'
import { useI18n } from '@/features/i18n/hooks/use-i18n'

type OverviewStatsProps = { examinations: ExaminationListItem[] }

export function OverviewStats({ examinations }: OverviewStatsProps) {
	const { t } = useI18n()
	return (
		<section className="card-grid" aria-label={t.overview.summary}>
			<StatCard value={examinations.length} label={t.overview.examinations} />
			<StatCard
				value={countAllOutOfRange(examinations)}
				label={t.overview.outOfRange}
				valueClassName="text-flag-high"
			/>
			<StatCard value={countExamTypes(examinations)} label={t.overview.kindsOfTests} />
		</section>
	)
}
