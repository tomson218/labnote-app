import { useSuspenseQuery } from '@tanstack/react-query'
import { Link, createFileRoute } from '@tanstack/react-router'
import { ChartLine } from 'lucide-react'
import { PageHeader } from '@/shared/components/page-header'
import { Button } from '@/shared/ui/button'
import { DeleteExaminationButton } from '@/features/exams/components/delete-examination-button'
import { ExaminationFacts } from '@/features/exams/components/examination-facts'
import { ResultsTable } from '@/features/exams/components/results-table'
import { examinationQueryOptions } from '@/features/exams/api/examination-queries'
import { useTranslation } from '@/features/language/hooks/use-translation'

export const Route = createFileRoute('/_authed/results/$id')({
	loader: ({ context, params }) => context.queryClient.query(examinationQueryOptions(params.id)),
	component: ExaminationPage,
})

function ExaminationPage() {
	const { id: examinationId } = Route.useParams()
	const { data: examination } = useSuspenseQuery(examinationQueryOptions(examinationId))
	const { id, examType, results, notes } = examination
	const { text } = useTranslation()

	return (
		<article className="page">
			<PageHeader
				eyebrow={examType.category}
				title={examType.name}
				actions={
					<>
						<Button asChild variant="secondary">
							<Link to="/trends/$examTypeId" params={{ examTypeId: examType.id }}>
								<ChartLine /> {text.trends.seeTrends}
							</Link>
						</Button>
						<DeleteExaminationButton examinationId={id} />
					</>
				}
			/>

			<ExaminationFacts examination={examination} />

			<section className="flex flex-col gap-4 surface-pad">
				<h2 className="section-title">{text.examination.results}</h2>
				<ResultsTable results={results} />
			</section>

			{notes && (
				<section className="surface-pad">
					<h2 className="section-title mb-2">{text.examination.notes}</h2>
					<p className="whitespace-pre-line text-muted-foreground">{notes}</p>
				</section>
			)}
		</article>
	)
}
