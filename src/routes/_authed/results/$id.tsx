import { useSuspenseQuery } from '@tanstack/react-query'
import { Link, createFileRoute } from '@tanstack/react-router'
import { CalendarPlus, ChartLine, Pencil, Printer } from 'lucide-react'
import { z } from 'zod'
import { PageHeader } from '@/shared/components/page-header'
import { attachmentsQueryOptions } from '@/features/attachments/api/queries/attachments-query'
import { AttachmentGallery } from '@/features/attachments/components/attachment-gallery'
import { Button } from '@/shared/ui/button'
import { DeleteExaminationPanel } from '@/features/exams/components/delete-examination-panel'
import { ExaminationFacts } from '@/features/exams/components/examination-facts'
import { ResultsSummary } from '@/features/exams/components/results-summary'
import { ResultsTable } from '@/features/exams/components/results-table'
import { examinationQueryOptions } from '@/features/exams/api/queries/examination-query'
import { ExplanationPanel } from '@/features/explanation/components/explanation-panel'
import { fetchExplanationAvailability } from '@/features/explanation/server/explanation-functions'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { useCatalogNames } from '@/features/exams/hooks/use-catalog-names'

/** `?attachment=failed`: set by the import page when the photo could not be kept. */
const searchSchema = z.object({ attachment: z.literal('failed').optional().catch(undefined) })

export const Route = createFileRoute('/_authed/results/$id')({
	validateSearch: searchSchema,
	loader: async ({ context, params }) => {
		const [, , availability] = await Promise.all([
			context.queryClient.query(examinationQueryOptions(params.id)),
			context.queryClient.query(attachmentsQueryOptions(params.id)),
			fetchExplanationAvailability(),
		])
		return availability
	},
	component: ExaminationPage,
})

function ExaminationPage() {
	const { id: examinationId } = Route.useParams()
	const { data: examination } = useSuspenseQuery(examinationQueryOptions(examinationId))
	const { id, examType, results, notes } = examination
	const { text } = useTranslation()
	const { examTypeName } = useCatalogNames()
	const { isEnabled: isExplanationEnabled } = Route.useLoaderData()
	const { attachment } = Route.useSearch()
	const isPhotoMissing = attachment === 'failed'
	const navigate = Route.useNavigate()

	async function handleExaminationDeleted() {
		await navigate({ to: '/results', search: { deleted: true } })
	}

	return (
		<article className="page">
			<div className="flex flex-col gap-3">
				<PageHeader
					title={examTypeName(examType)}
					actions={
						<div className="page-actions">
							<Button asChild>
								<Link to="/visits/new" search={{ examination: id }}>
									<CalendarPlus /> {text.examination.addToVisit}
								</Link>
							</Button>
							<Button asChild variant="secondary">
								<Link to="/report" search={{ ids: [id] }}>
									<Printer /> {text.examination.print}
								</Link>
							</Button>
							<Button asChild variant="secondary">
								<Link to="/trends/$examTypeId" params={{ examTypeId: examType.id }}>
									<ChartLine /> {text.trends.seeTrends}
								</Link>
							</Button>
							<Button asChild variant="secondary">
								<Link to="/results/$id/edit" params={{ id }}>
									<Pencil /> {text.common.edit}
								</Link>
							</Button>
						</div>
					}
				/>
				<ExaminationFacts examination={examination} />
				{notes && (
					<p className="examination-notes">
						<strong>{text.examination.notes}:</strong> {notes}
					</p>
				)}
			</div>

			{isPhotoMissing && (
				<p role="alert" className="field-error">
					{text.attachments.notKept}{' '}
					<Link className="underline underline-offset-4" to="/results/$id/edit" params={{ id }}>
						{text.attachments.addOnEditPage}
					</Link>
				</p>
			)}

			<section className="results-section" aria-labelledby="results-title">
				<header className="flex flex-col gap-2">
					<h2 id="results-title" className="section-title">
						{text.examination.results}
					</h2>
					<ResultsSummary results={results} />
				</header>
				<ResultsTable results={results} examTypeId={examType.id} labelledBy="results-title" />
				<p className="field-hint">{text.examination.rangesHint}</p>
			</section>

			<AttachmentGallery examinationId={id} />

			{isExplanationEnabled && <ExplanationPanel examinationId={id} />}

			<DeleteExaminationPanel examinationId={id} onDeleted={handleExaminationDeleted} />
		</article>
	)
}
