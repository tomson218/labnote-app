import { useSuspenseQuery } from '@tanstack/react-query'
import { Link, createFileRoute } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { EmptyState } from '@/shared/components/empty-state'
import { PageHeader } from '@/shared/components/page-header'
import { Button } from '@/shared/ui/button'
import { examinationsQueryOptions } from '@/features/exams/queries/examination-queries'
import { useI18n } from '@/features/i18n/hooks/use-i18n'
import { VisitSection } from '@/features/visits/components/visit-section'
import { splitVisits } from '@/features/visits/lib/visit-timeline'
import { visitsQueryOptions } from '@/features/visits/queries/visit-queries'

export const Route = createFileRoute('/_authed/visits/')({
	loader: ({ context }) =>
		Promise.all([
			context.queryClient.query(visitsQueryOptions()),
			context.queryClient.query(examinationsQueryOptions()),
		]),
	component: VisitsPage,
})

function VisitsPage() {
	const { t } = useI18n()
	const { data: visits } = useSuspenseQuery(visitsQueryOptions())
	const { data: examinations } = useSuspenseQuery(examinationsQueryOptions())
	const { upcoming, past } = splitVisits(visits, new Date())
	const isEmpty = visits.length === 0

	return (
		<article className="page">
			<PageHeader
				eyebrow={t.visits.eyebrow}
				title={t.visits.title}
				description={t.visits.description}
				actions={
					<Button asChild>
						<Link to="/visits/new">
							<Plus /> {t.visits.add}
						</Link>
					</Button>
				}
			/>
			{isEmpty && <EmptyState title={t.visits.emptyTitle} description={t.visits.emptyDescription} />}
			<VisitSection title={t.visits.upcoming} visits={upcoming} examinations={examinations} />
			<VisitSection title={t.visits.past} visits={past} examinations={examinations} />
		</article>
	)
}
