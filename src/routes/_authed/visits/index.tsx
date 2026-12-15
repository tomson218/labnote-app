import { useSuspenseQuery } from '@tanstack/react-query'
import { Link, createFileRoute } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { EmptyState } from '@/shared/components/empty-state'
import { PageHeader } from '@/shared/components/page-header'
import { Button } from '@/shared/ui/button'
import { examinationsQueryOptions } from '@/features/exams/api/queries/examinations-query'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { VisitSection } from '@/features/visits/components/visit-section'
import { splitVisits } from '@/features/visits/lib/visit-timeline'
import { visitsQueryOptions } from '@/features/visits/api/queries/visits-query'

export const Route = createFileRoute('/_authed/visits/')({
	loader: ({ context }) =>
		Promise.all([
			context.queryClient.query(visitsQueryOptions()),
			context.queryClient.query(examinationsQueryOptions()),
		]),
	component: VisitsPage,
})

function VisitsPage() {
	const { text } = useTranslation()
	const { data: visits } = useSuspenseQuery(visitsQueryOptions())
	const { data: examinations } = useSuspenseQuery(examinationsQueryOptions())
	const { upcoming, past } = splitVisits(visits, new Date())
	const isEmpty = visits.length === 0

	return (
		<article className="page">
			<PageHeader
				eyebrow={text.visits.eyebrow}
				title={text.visits.title}
				description={text.visits.description}
				actions={
					<Button asChild>
						<Link to="/visits/new">
							<Plus /> {text.visits.add}
						</Link>
					</Button>
				}
			/>
			{isEmpty && <EmptyState title={text.visits.emptyTitle} description={text.visits.emptyDescription} />}
			<VisitSection title={text.visits.upcoming} visits={upcoming} examinations={examinations} />
			<VisitSection title={text.visits.past} visits={past} examinations={examinations} />
		</article>
	)
}
