import { useSuspenseQuery } from '@tanstack/react-query'
import { Link, createFileRoute } from '@tanstack/react-router'
import { CalendarPlus, ChartLine, Check, Ellipsis, FileText, Image, Pencil } from 'lucide-react'
import { z } from 'zod'
import type { ExamType, Examination } from '@prisma/client'
import { BackLink } from '@/shared/components/back-link'
import { PageHeader } from '@/shared/components/page-header'
import { attachmentsQueryOptions } from '@/features/attachments/api/queries/attachments-query'
import { AttachmentGallery } from '@/features/attachments/components/attachment-gallery'
import { Button } from '@/shared/ui/button'
import { ExaminationFacts } from '@/features/exams/components/examination-facts'
import { ExaminationNeighbours } from '@/features/exams/components/examination-neighbours'
import { ResultNotFound } from '@/features/exams/components/result-not-found'
import { ResultSkeleton } from '@/features/exams/components/result-skeleton'
import { ResultsSummary } from '@/features/exams/components/results-summary'
import { ResultsTable } from '@/features/exams/components/results-table'
import { examTypesQueryOptions } from '@/features/exams/api/queries/exam-types-query'
import { examinationQueryOptions } from '@/features/exams/api/queries/examination-query'
import { examinationsQueryOptions } from '@/features/exams/api/queries/examinations-query'
import { useGeneralNorms } from '@/features/exams/hooks/use-general-norms'
import { examTypeName } from '@/features/exams/lib/catalog-names'
import { flagFor, isOutOfRange } from '@/features/exams/lib/flags'
import { examinationNeighbours } from '@/features/exams/lib/neighbours'
import { hasRange } from '@/features/exams/lib/range'
import { ExplanationPanel } from '@/features/explanation/components/explanation-panel'
import { fetchExplanationAvailability } from '@/features/explanation/server/explanation-functions'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { useCatalogNames } from '@/features/exams/hooks/use-catalog-names'
import { formatDate } from '@/shared/lib/format'

/** `?attachment=failed`: set by the import page when the photo could not be kept. */
const searchSchema = z.object({ attachment: z.literal('failed').optional().catch(undefined) })

export const Route = createFileRoute('/_authed/results/$id')({
	validateSearch: searchSchema,
	// Everything in parallel: the list of all examinations (shared with the overview) gives the neighbours.
	loader: async ({ context, params }) => {
		const { queryClient, language } = context
		const [examination, , , , availability] = await Promise.all([
			queryClient.query(examinationQueryOptions(params.id)),
			queryClient.query(attachmentsQueryOptions(params.id)),
			queryClient.query(examinationsQueryOptions()),
			queryClient.query(examTypesQueryOptions()),
			fetchExplanationAvailability(),
		])
		const title = `${examTypeName(examination.examType, language)} · ${formatDate(examination.takenAt, language)} · labnote.`
		return { ...availability, title }
	},
	head: ({ loaderData }) => ({ meta: [{ title: loaderData?.title }] }),
	pendingComponent: ResultSkeleton,
	notFoundComponent: ResultNotFound,
	component: ExaminationPage,
})

type ActionsProps = { id: Examination['id']; examTypeId: ExamType['id'] }

function SecondaryActions({ id, examTypeId }: ActionsProps) {
	const { text } = useTranslation()
	return (
		<>
			<Button asChild variant="secondary">
				<Link to="/report" search={{ ids: [id] }}>
					<FileText /> {text.examination.print}
				</Link>
			</Button>
			<Button asChild variant="secondary">
				<Link to="/trends/$examTypeId" params={{ examTypeId }}>
					<ChartLine /> {text.trends.seeTrends}
				</Link>
			</Button>
			<Button asChild variant="secondary">
				<Link to="/results/$id/edit" params={{ id }}>
					<Pencil /> {text.common.edit}
				</Link>
			</Button>
		</>
	)
}

/** Desktop: every action in a row. Phone: the primary one plus "More", so the values stay above the fold. */
function ExaminationActions({ id, examTypeId }: ActionsProps) {
	const { text } = useTranslation()
	return (
		<div className="page-actions">
			<Button asChild>
				<Link to="/visits/new" search={{ examination: id }}>
					<CalendarPlus /> {text.examination.addToVisit}
				</Link>
			</Button>
			<div className="page-actions-secondary">
				<SecondaryActions id={id} examTypeId={examTypeId} />
			</div>
			<details className="more-actions">
				<summary className="more-actions-toggle">
					<Ellipsis aria-hidden className="size-4" /> {text.common.more}
				</summary>
				<div className="more-actions-menu">
					<SecondaryActions id={id} examTypeId={examTypeId} />
				</div>
			</details>
		</div>
	)
}

type ResultsSectionProps = {
	examination: Pick<Examination, 'id' | 'results'> & { examType: Pick<ExamType, 'id'> }
	earlier?: Pick<Examination, 'takenAt' | 'results'>
}

function ResultsHeader({ examination, earlier }: ResultsSectionProps) {
	const { text, language } = useTranslation()
	const { id, results } = examination
	const hasOutOfRange = results.some(isOutOfRange)
	const hasNormal = results.some((result) => flagFor(result) === 'normal')
	return (
		<header className="flex flex-col gap-2">
			<h2 id="results-title" className="section-title">
				{text.examination.results}
			</h2>
			<ResultsSummary results={results} />
			{hasOutOfRange && (
				<p className="results-next">
					{text.examination.nextStep}{' '}
					<Link to="/visits/new" search={{ examination: id }}>
						{text.examination.nextStepLink}
					</Link>
				</p>
			)}
			{earlier && (
				<p className="results-hint">{text.examination.previousFrom(formatDate(earlier.takenAt, language))}</p>
			)}
			{hasNormal && (
				<p className="results-legend">
					<Check aria-hidden className="size-4 text-flag-normal" /> {text.examination.normalLegend}
				</p>
			)}
		</header>
	)
}

type NormsHintProps = { id: Examination['id']; hasOutOfRange: boolean; generalCount: number; rangedCount: number }

/** What the percentages mean, and which norms are only typical ones, with the way to enter the lab's own. */
function NormsHint({ id, hasOutOfRange, generalCount, rangedCount }: NormsHintProps) {
	const { text } = useTranslation()
	const generalHint = generalCount === rangedCount ? text.examination.allGeneralHint : text.examination.generalHint
	return (
		<div className="results-hint">
			{hasOutOfRange && <p>{text.examination.percentHint}</p>}
			{generalCount > 0 && (
				<p>
					{generalHint}{' '}
					<Link to="/results/$id/edit" params={{ id }}>
						{text.examination.generalHintLink}
					</Link>
				</p>
			)}
		</div>
	)
}

function ResultsSection({ examination, earlier }: ResultsSectionProps) {
	const { id, results, examType } = examination
	const generalNorms = useGeneralNorms(examType.id, results)
	const rangedCount = results.filter(hasRange).length
	// Tag rows only when general and lab norms are mixed; when all are general, the hint says so once.
	const isMixed = generalNorms.size < rangedCount
	return (
		<section className="results-section" aria-labelledby="results-title">
			<ResultsHeader examination={examination} earlier={earlier} />
			<ResultsTable
				results={results}
				examTypeId={examType.id}
				labelledBy="results-title"
				previous={earlier}
				generalNorms={isMixed ? generalNorms : new Set()}
			/>
			<NormsHint
				id={id}
				hasOutOfRange={results.some(isOutOfRange)}
				generalCount={generalNorms.size}
				rangedCount={rangedCount}
			/>
		</section>
	)
}

type DetailsProps = {
	examination: Pick<Examination, 'id' | 'takenAt' | 'lab' | 'source' | 'notes'>
	earlier?: Pick<Examination, 'id' | 'takenAt'>
	later?: Pick<Examination, 'id' | 'takenAt'>
}

/** Under the title: the facts, steps to earlier/later results, the original photo and the user's notes. */
function ExaminationDetails({ examination, earlier, later }: DetailsProps) {
	const { text } = useTranslation()
	const { data: attachments } = useSuspenseQuery(attachmentsQueryOptions(examination.id))
	const { notes } = examination
	return (
		<>
			<ExaminationFacts examination={examination} />
			<ExaminationNeighbours earlier={earlier} later={later} />
			{attachments.length > 0 && (
				<a className="facts-link" href="#attachment-gallery">
					<Image aria-hidden className="size-4" /> {text.attachments.original}
				</a>
			)}
			{notes && (
				<p className="examination-notes">
					<strong>{text.examination.notes}:</strong> {notes}
				</p>
			)}
		</>
	)
}

function PhotoMissingNotice({ id }: Pick<Examination, 'id'>) {
	const { text } = useTranslation()
	return (
		<p role="status" className="notice" data-tone="warning">
			{text.attachments.notKept}{' '}
			<Link className="underline underline-offset-4" to="/results/$id/edit" params={{ id }}>
				{text.attachments.addOnEditPage}
			</Link>
		</p>
	)
}

function ExaminationPage() {
	const { id: examinationId } = Route.useParams()
	const { data: examination } = useSuspenseQuery(examinationQueryOptions(examinationId))
	const { id, examType } = examination
	const { data: allExaminations } = useSuspenseQuery(examinationsQueryOptions())
	const sameType = allExaminations.filter((item) => item.examType.id === examType.id)
	const { earlier, later } = examinationNeighbours(sameType, id)
	const { text } = useTranslation()
	const { examTypeName: translatedExamTypeName } = useCatalogNames()
	const { isEnabled: isExplanationEnabled } = Route.useLoaderData()
	const { attachment } = Route.useSearch()

	return (
		<article className="page">
			<BackLink fallbackTo="/results" fallbackLabel={text.examination.backToResults} />
			<PageHeader
				title={translatedExamTypeName(examType)}
				details={<ExaminationDetails examination={examination} earlier={earlier} later={later} />}
				actions={<ExaminationActions id={id} examTypeId={examType.id} />}
			/>
			{attachment === 'failed' && <PhotoMissingNotice id={id} />}
			<ResultsSection examination={examination} earlier={earlier} />
			{isExplanationEnabled && <ExplanationPanel examinationId={id} />}
			<AttachmentGallery examinationId={id} />
		</article>
	)
}
