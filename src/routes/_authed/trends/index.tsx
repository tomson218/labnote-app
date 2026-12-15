import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { EmptyState } from '@/shared/components/empty-state'
import { PageHeader } from '@/shared/components/page-header'
import { examTypesQueryOptions } from '@/features/exams/queries/exam-type-queries'
import { examinationsQueryOptions } from '@/features/exams/queries/examination-queries'
import { useI18n } from '@/features/i18n/hooks/use-i18n'
import { TrendGroupCard } from '@/features/trends/components/trend-group-card'
import { WatchList } from '@/features/trends/components/watch-list'
import { buildTrendGroups, buildWatchList } from '@/features/trends/lib/trend-outlook'

export const Route = createFileRoute('/_authed/trends/')({
	loader: ({ context }) =>
		Promise.all([
			context.queryClient.query(examinationsQueryOptions()),
			context.queryClient.query(examTypesQueryOptions()),
		]),
	component: TrendsPage,
})

function TrendsPage() {
	const { t } = useI18n()
	const { data: examinations } = useSuspenseQuery(examinationsQueryOptions())
	const { data: examTypes } = useSuspenseQuery(examTypesQueryOptions())
	const groups = buildTrendGroups(examTypes, examinations)
	const isEmpty = groups.length === 0

	return (
		<article className="page">
			<PageHeader eyebrow={t.trends.eyebrow} title={t.trends.title} description={t.trends.description} />
			{isEmpty && <EmptyState title={t.trends.emptyTitle} description={t.trends.emptyDescription} />}
			{!isEmpty && <WatchList items={buildWatchList(groups)} />}
			{!isEmpty && (
				<section className="flex flex-col gap-4">
					<h2 className="section-title">{t.trends.historyTitle}</h2>
					<ul className="card-grid">
						{groups.map((group) => (
							<li key={group.examType.id}>
								<TrendGroupCard group={group} />
							</li>
						))}
					</ul>
				</section>
			)}
			<p className="field-hint">{t.trends.disclaimer}</p>
		</article>
	)
}
