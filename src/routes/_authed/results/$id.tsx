import { useSuspenseQuery } from '@tanstack/react-query'
import { Link, createFileRoute } from '@tanstack/react-router'
import { ChartLine, Pencil } from 'lucide-react'
import { z } from 'zod'
import { PageHeader } from '@/shared/components/page-header'
import { attachmentsQueryOptions } from '@/features/attachments/api/queries/attachments-query'
import { AttachmentGallery } from '@/features/attachments/components/attachment-gallery'
import { Button } from '@/shared/ui/button'
import { DeleteExaminationButton } from '@/features/exams/components/delete-examination-button'
import { ExaminationFacts } from '@/features/exams/components/examination-facts'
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
	const { examTypeName, categoryName } = useCatalogNames()
	const { isEnabled: isExplanationEnabled } = Route.useLoaderData()
	const { attachment } = Route.useSearch()
	const isPhotoMissing = attachment === 'failed'
	const navigate = Route.useNavigate()

	async function handleExaminationDeleted() {
		await navigate({ to: '/results' })
	}

	return (
		<article className="page">
			<PageHeader
				eyebrow={categoryName(examType.category)}
				title={examTypeName(examType)}
				actions={
					<>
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
						<DeleteExaminationButton examinationId={id} onDeleted={handleExaminationDeleted} />
					</>
				}
			/>

			<ExaminationFacts examination={examination} />

			<section className="flex flex-col gap-4 surface-pad">
				<h2 className="section-title">{text.examination.results}</h2>
				<ResultsTable results={results} />
			</section>

			{isPhotoMissing && (
				<p role="alert" className="field-error">
					{text.attachments.notKept}
				</p>
			)}
			<AttachmentGallery examinationId={id} />

			{isExplanationEnabled && <ExplanationPanel examinationId={id} />}

			{notes && (
				<section className="surface-pad">
					<h2 className="section-title mb-2">{text.examination.notes}</h2>
					<p className="whitespace-pre-line text-muted-foreground">{notes}</p>
				</section>
			)}
		</article>
	)
}
