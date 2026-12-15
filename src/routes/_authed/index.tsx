import { useSuspenseQuery } from '@tanstack/react-query'
import { Link, createFileRoute } from '@tanstack/react-router'
import { FileUp, Plus } from 'lucide-react'
import { EmptyState } from '@/components/empty-state'
import { Button } from '@/components/ui/button'
import { ExaminationList } from '@/features/exams/components/examination-list'
import { OverviewStats } from '@/features/exams/components/overview-stats'
import { examinationsQueryOptions } from '@/features/exams/queries/examination-queries'

const RECENT_COUNT = 5

export const Route = createFileRoute('/_authed/')({
	loader: ({ context }) => context.queryClient.query(examinationsQueryOptions()),
	component: OverviewPage,
})

function OverviewPage() {
	const { data: examinations } = useSuspenseQuery(examinationsQueryOptions())
	const recentExaminations = examinations.slice(0, RECENT_COUNT)
	const isEmpty = examinations.length === 0

	return (
		<article className="page">
			<section className="hero">
				<p className="eyebrow">Your lab notebook</p>
				<h1 className="page-title mt-3 max-w-2xl">
					Every result, <em className="text-primary">beautifully</em> in one place.
				</h1>
				<p className="lede mt-4">
					Keep your blood work and other examinations, compare them with reference ranges and see what changed
					over time.
				</p>
				<nav className="actions mt-8" aria-label="Quick actions">
					<Button asChild size="lg">
						<Link to="/results/new">
							<Plus /> Add result
						</Link>
					</Button>
					<Button asChild size="lg" variant="outline">
						<Link to="/import">
							<FileUp /> Import from file
						</Link>
					</Button>
				</nav>
			</section>

			<OverviewStats examinations={examinations} />

			<section className="flex flex-col gap-4">
				<h2 className="section-title">Recent</h2>
				{isEmpty ? (
					<EmptyState
						title="No results yet"
						description="Add your first examination by hand or import it from a text file."
					/>
				) : (
					<ExaminationList examinations={recentExaminations} />
				)}
			</section>
		</article>
	)
}
