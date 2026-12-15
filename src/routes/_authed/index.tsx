import { useSuspenseQuery } from '@tanstack/react-query'
import { Link, createFileRoute } from '@tanstack/react-router'
import { FileUp, Plus } from 'lucide-react'
import { EmptyState } from '@/shared/components/empty-state'
import { Button } from '@/shared/ui/button'
import { ExaminationList } from '@/features/exams/components/examination-list'
import { OverviewStats } from '@/features/exams/components/overview-stats'
import { examinationsQueryOptions } from '@/features/exams/api/queries/examinations-query'
import { useTranslation } from '@/features/language/hooks/use-translation'

const RECENT_COUNT = 5

export const Route = createFileRoute('/_authed/')({
	loader: ({ context }) => context.queryClient.query(examinationsQueryOptions()),
	component: OverviewPage,
})

function OverviewPage() {
	const { data: examinations } = useSuspenseQuery(examinationsQueryOptions())
	const { text } = useTranslation()
	const recentExaminations = examinations.slice(0, RECENT_COUNT)
	const isEmpty = examinations.length === 0

	return (
		<article className="page">
			<section className="hero">
				<p className="eyebrow">{text.overview.eyebrow}</p>
				<h1 className="page-title mt-3 max-w-2xl">
					{text.overview.titleStart}
					<em className="text-primary">{text.overview.titleEmphasis}</em>
					{text.overview.titleEnd}
				</h1>
				<p className="lede mt-4">{text.overview.lede}</p>
				<nav className="actions mt-8" aria-label={text.overview.quickActions}>
					<Button asChild size="lg">
						<Link to="/results/new">
							<Plus /> {text.common.addResult}
						</Link>
					</Button>
					<Button asChild size="lg" variant="outline">
						<Link to="/import">
							<FileUp /> {text.overview.importFromFile}
						</Link>
					</Button>
				</nav>
			</section>

			<OverviewStats examinations={examinations} />

			<section className="flex flex-col gap-4">
				<h2 className="section-title">{text.overview.recent}</h2>
				{isEmpty ? (
					<EmptyState title={text.overview.emptyTitle} description={text.overview.emptyDescription} />
				) : (
					<ExaminationList examinations={recentExaminations} />
				)}
			</section>
		</article>
	)
}
