import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { PageHeader } from '@/shared/components/page-header'
import { examinationsQueryOptions } from '@/features/exams/queries/examination-queries'
import { useI18n } from '@/features/i18n/hooks/use-i18n'
import { VisitForm } from '@/features/visits/components/visit-form'
import { visitQueryOptions } from '@/features/visits/queries/visit-queries'

export const Route = createFileRoute('/_authed/visits/$id')({
	loader: ({ context, params }) =>
		Promise.all([
			context.queryClient.query(visitQueryOptions(params.id)),
			context.queryClient.query(examinationsQueryOptions()),
		]),
	component: EditVisitPage,
})

function EditVisitPage() {
	const { t } = useI18n()
	const { id } = Route.useParams()
	const { data: visit } = useSuspenseQuery(visitQueryOptions(id))
	const { data: examinations } = useSuspenseQuery(examinationsQueryOptions())

	return (
		<article className="page">
			<PageHeader eyebrow={t.visits.editEyebrow} title={visit.doctor} />
			<VisitForm key={visit.id} examinations={examinations} visit={visit} />
		</article>
	)
}
