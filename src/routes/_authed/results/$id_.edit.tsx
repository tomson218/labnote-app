import { useSuspenseQuery } from '@tanstack/react-query'
import { Link, createFileRoute } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { PageHeader } from '@/shared/components/page-header'
import { attachmentsQueryOptions } from '@/features/attachments/api/queries/attachments-query'
import { AttachmentGallery } from '@/features/attachments/components/attachment-gallery'
import { DeleteExaminationPanel } from '@/features/exams/components/delete-examination-panel'
import { ExaminationForm } from '@/features/exams/components/examination-form'
import { examTypesQueryOptions } from '@/features/exams/api/queries/exam-types-query'
import { examinationQueryOptions } from '@/features/exams/api/queries/examination-query'
import { useCatalogNames } from '@/features/exams/hooks/use-catalog-names'
import { useTranslation } from '@/features/language/hooks/use-translation'

// `$id_` keeps this page out of the `$id` page's layout: /results/$id/edit replaces it instead of nesting in it.
export const Route = createFileRoute('/_authed/results/$id_/edit')({
	loader: ({ context, params }) =>
		Promise.all([
			context.queryClient.query(examinationQueryOptions(params.id)),
			context.queryClient.query(examTypesQueryOptions()),
			context.queryClient.query(attachmentsQueryOptions(params.id)),
		]),
	component: EditResultPage,
})

function EditResultPage() {
	const { id } = Route.useParams()
	const { data: examination } = useSuspenseQuery(examinationQueryOptions(id))
	const { data: examTypes } = useSuspenseQuery(examTypesQueryOptions())
	const { text } = useTranslation()
	const { examTypeName } = useCatalogNames()
	const navigate = Route.useNavigate()

	async function handleExaminationDeleted() {
		await navigate({ to: '/results', search: { deleted: true } })
	}

	return (
		<article className="page">
			<Link to="/results/$id" params={{ id }} className="back-link">
				<ArrowLeft aria-hidden className="size-4" /> {text.examination.backToResult}
			</Link>
			<PageHeader
				eyebrow={text.editResult.eyebrow}
				title={examTypeName(examination.examType)}
				description={text.editResult.description}
			/>
			<ExaminationForm
				key={examination.id}
				examTypes={examTypes}
				source={examination.source}
				examination={examination}
				cancelAction={
					<Button asChild variant="ghost">
						<Link to="/results/$id" params={{ id }}>
							{text.common.cancel}
						</Link>
					</Button>
				}
			/>
			<AttachmentGallery examinationId={examination.id} isEditable />
			<DeleteExaminationPanel examinationId={examination.id} onDeleted={handleExaminationDeleted} />
		</article>
	)
}
