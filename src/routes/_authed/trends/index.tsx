import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { EmptyState } from '@/shared/components/empty-state'
import { PageHeader } from '@/shared/components/page-header'
import { examTypesQueryOptions } from '@/features/exams/api/queries/exam-types-query'
import { examinationsQueryOptions } from '@/features/exams/api/queries/examinations-query'
import { useTranslation } from '@/features/language/hooks/use-translation'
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
	const { text } = useTranslation()
	const { data: examinations } = useSuspenseQuery(examinationsQueryOptions())
	const { data: examTypes } = useSuspenseQuery(examTypesQueryOptions())
	const groups = buildTrendGroups(examTypes, examinations)
	const isEmpty = groups.length === 0

	return (
		<article className="page">
			<PageHeader eyebrow={text.trends.eyebrow} title={text.trends.title} description={text.trends.description} />
			{isEmpty && <EmptyState title={text.trends.emptyTitle} description={text.trends.emptyDescription} />}
			{!isEmpty && <WatchList items={buildWatchList(groups)} />}
			{!isEmpty && (
				<section className="flex flex-col gap-4">
					<h2 className="section-title">{text.trends.historyTitle}</h2>
					<ul className="card-grid">
						{groups.map((group) => (
							<li key={group.examType.id}>
								<TrendGroupCard group={group} />
							</li>
						))}
					</ul>
				</section>
			)}
			<p className="field-hint">{text.trends.disclaimer}</p>
		</article>
	)
}
