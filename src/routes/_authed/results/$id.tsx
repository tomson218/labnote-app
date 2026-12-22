import { useSuspenseQuery } from '@tanstack/react-query'
import { Link, createFileRoute } from '@tanstack/react-router'
import { ArrowLeft, CalendarPlus, ChartLine, FileText, Pencil } from 'lucide-react'
import { z } from 'zod'
import { PageHeader } from '@/shared/components/page-header'
import { attachmentsQueryOptions } from '@/features/attachments/api/queries/attachments-query'
import { AttachmentGallery } from '@/features/attachments/components/attachment-gallery'
import { Button } from '@/shared/ui/button'
import { ExaminationFacts } from '@/features/exams/components/examination-facts'
import { ExaminationNeighbours } from '@/features/exams/components/examination-neighbours'
import { ResultsSummary } from '@/features/exams/components/results-summary'
import { ResultsTable } from '@/features/exams/components/results-table'
import { examinationQueryOptions } from '@/features/exams/api/queries/examination-query'
import { examinationsQueryOptions } from '@/features/exams/api/queries/examinations-query'
import { examTypeName } from '@/features/exams/lib/catalog-names'
import { examinationNeighbours } from '@/features/exams/lib/neighbours'
import { ExplanationPanel } from '@/features/explanation/components/explanation-panel'
import { fetchExplanationAvailability } from '@/features/explanation/server/explanation-functions'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { useCatalogNames } from '@/features/exams/hooks/use-catalog-names'
import { formatDate } from '@/shared/lib/format'

/** `?attachment=failed`: set by the import page when the photo could not be kept. */
const searchSchema = z.object({ attachment: z.literal('failed').optional().catch(undefined) })

export const Route = createFileRoute('/_authed/results/$id')({
	validateSearch: searchSchema,
	loader: async ({ context, params }) => {
		const { queryClient, language } = context
		const [examination, , availability] = await Promise.all([
			queryClient.query(examinationQueryOptions(params.id)),
			queryClient.query(attachmentsQueryOptions(params.id)),
			fetchExplanationAvailability(),
		])
		await queryClient.query(examinationsQueryOptions({ examTypeId: examination.examType.id }))
		const title = `${examTypeName(examination.examType, language)} · ${formatDate(examination.takenAt, language)} · labnote.`
		return { ...availability, title }
	},
	head: ({ loaderData }) => ({ meta: [{ title: loaderData?.title }] }),
	component: ExaminationPage,
})

function ExaminationPage() {
	const { id: examinationId } = Route.useParams()
	const { data: examination } = useSuspenseQuery(examinationQueryOptions(examinationId))
	const { id, examType, results, notes } = examination
	const { data: sameType } = useSuspenseQuery(examinationsQueryOptions({ examTypeId: examType.id }))
	const { earlier, later } = examinationNeighbours(sameType, id)
	const { text, language } = useTranslation()
	const { examTypeName: translatedExamTypeName } = useCatalogNames()
	const { isEnabled: isExplanationEnabled } = Route.useLoaderData()
	const { attachment } = Route.useSearch()
	const isPhotoMissing = attachment === 'failed'

	return (
		<article className="page">
			<Link to="/results" className="back-link">
				<ArrowLeft aria-hidden className="size-4" /> {text.examination.backToResults}
			</Link>
			<PageHeader
				title={translatedExamTypeName(examType)}
				details={
					<>
						<ExaminationFacts examination={examination} />
						{notes && (
							<p className="examination-notes">
								<strong>{text.examination.notes}:</strong> {notes}
							</p>
						)}
					</>
				}
				actions={
					<div className="page-actions">
						<Button asChild>
							<Link to="/visits/new" search={{ examination: id }}>
								<CalendarPlus /> {text.examination.addToVisit}
							</Link>
						</Button>
						<Button asChild variant="secondary">
							<Link to="/report" search={{ ids: [id] }}>
								<FileText /> {text.examination.print}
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

			<section className="results-section" aria-labelledby="results-title">
				<header className="flex flex-col gap-2">
					<h2 id="results-title" className="section-title">
						{text.examination.results}
					</h2>
					<ResultsSummary results={results} />
					{earlier && (
						<p className="field-hint">
							{text.examination.previousFrom(formatDate(earlier.takenAt, language))}
						</p>
					)}
				</header>
				<ResultsTable
					results={results}
					examTypeId={examType.id}
					labelledBy="results-title"
					previous={earlier?.results}
				/>
				<p className="results-hint">
					{text.examination.rangesHint}{' '}
					<Link to="/results/$id/edit" params={{ id }}>
						{text.examination.rangesHintLink}
					</Link>
				</p>
			</section>

			{isExplanationEnabled && <ExplanationPanel examinationId={id} />}

			{isPhotoMissing && (
				<p role="status" className="notice" data-tone="warning">
					{text.attachments.notKept}{' '}
					<Link className="underline underline-offset-4" to="/results/$id/edit" params={{ id }}>
						{text.attachments.addOnEditPage}
					</Link>
				</p>
			)}
			<AttachmentGallery examinationId={id} />

			<ExaminationNeighbours earlier={earlier} later={later} />
		</article>
	)
}
