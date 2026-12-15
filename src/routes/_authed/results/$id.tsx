import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { PageHeader } from '@/components/page-header'
import { DeleteExaminationButton } from '@/features/exams/components/delete-examination-button'
import { ExaminationFacts } from '@/features/exams/components/examination-facts'
import { ResultsTable } from '@/features/exams/components/results-table'
import { examinationQueryOptions } from '@/features/exams/queries/examination-queries'

export const Route = createFileRoute('/_authed/results/$id')({
	loader: ({ context, params }) => context.queryClient.query(examinationQueryOptions(params.id)),
	component: ExaminationPage,
})

function ExaminationPage() {
	const { id: examinationId } = Route.useParams()
	const { data: examination } = useSuspenseQuery(examinationQueryOptions(examinationId))
	const { id, examType, results, notes } = examination

	return (
		<article className="page">
			<PageHeader
				eyebrow={examType.category}
				title={examType.name}
				actions={<DeleteExaminationButton examinationId={id} />}
			/>

			<ExaminationFacts examination={examination} />

			<section className="flex flex-col gap-4 surface-pad">
				<h2 className="section-title">Results</h2>
				<ResultsTable results={results} />
			</section>

			{notes && (
				<section className="surface-pad">
					<h2 className="section-title mb-2">Notes</h2>
					<p className="whitespace-pre-line text-muted-foreground">{notes}</p>
				</section>
			)}
		</article>
	)
}
