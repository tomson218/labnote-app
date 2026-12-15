import { useSuspenseQuery } from '@tanstack/react-query'
import { Link, createFileRoute } from '@tanstack/react-router'
import { FileUp, Plus } from 'lucide-react'
import { EmptyState } from '@/shared/components/empty-state'
import { Button } from '@/shared/ui/button'
import { ExaminationList } from '@/features/exams/components/examination-list'
import { OverviewStats } from '@/features/exams/components/overview-stats'
import { examinationsQueryOptions } from '@/features/exams/queries/examination-queries'
import { useI18n } from '@/features/i18n/hooks/use-i18n'

const RECENT_COUNT = 5

export const Route = createFileRoute('/_authed/')({
	loader: ({ context }) => context.queryClient.query(examinationsQueryOptions()),
	component: OverviewPage,
})

function OverviewPage() {
	const { data: examinations } = useSuspenseQuery(examinationsQueryOptions())
	const { t } = useI18n()
	const recentExaminations = examinations.slice(0, RECENT_COUNT)
	const isEmpty = examinations.length === 0

	return (
		<article className="page">
			<section className="hero">
				<p className="eyebrow">{t.overview.eyebrow}</p>
				<h1 className="page-title mt-3 max-w-2xl">
					{t.overview.titleStart}
					<em className="text-primary">{t.overview.titleEmphasis}</em>
					{t.overview.titleEnd}
				</h1>
				<p className="lede mt-4">{t.overview.lede}</p>
				<nav className="actions mt-8" aria-label={t.overview.quickActions}>
					<Button asChild size="lg">
						<Link to="/results/new">
							<Plus /> {t.common.addResult}
						</Link>
					</Button>
					<Button asChild size="lg" variant="outline">
						<Link to="/import">
							<FileUp /> {t.overview.importFromFile}
						</Link>
					</Button>
				</nav>
			</section>

			<OverviewStats examinations={examinations} />

			<section className="flex flex-col gap-4">
				<h2 className="section-title">{t.overview.recent}</h2>
				{isEmpty ? (
					<EmptyState title={t.overview.emptyTitle} description={t.overview.emptyDescription} />
				) : (
					<ExaminationList examinations={recentExaminations} />
				)}
			</section>
		</article>
	)
}
