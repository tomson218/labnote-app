import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { PageHeader } from '@/shared/components/page-header'
import { examinationsQueryOptions } from '@/features/exams/api/queries/examinations-query'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { VisitForm } from '@/features/visits/components/visit-form'
import { visitsQueryOptions } from '@/features/visits/api/queries/visits-query'
import { knownDoctors } from '@/features/visits/lib/specialties'
import { visitQueryOptions } from '@/features/visits/api/queries/visit-query'

export const Route = createFileRoute('/_authed/visits/$id')({
	loader: ({ context, params }) =>
		Promise.all([
			context.queryClient.query(visitQueryOptions(params.id)),
			context.queryClient.query(examinationsQueryOptions()),
			context.queryClient.query(visitsQueryOptions()),
		]),
	component: EditVisitPage,
})

function EditVisitPage() {
	const { text } = useTranslation()
	const { id } = Route.useParams()
	const { data: visit } = useSuspenseQuery(visitQueryOptions(id))
	const { data: examinations } = useSuspenseQuery(examinationsQueryOptions())
	const { data: visits } = useSuspenseQuery(visitsQueryOptions())

	return (
		<article className="page">
			<PageHeader eyebrow={text.visits.editEyebrow} title={visit.doctor} />
			<VisitForm key={visit.id} examinations={examinations} doctors={knownDoctors(visits)} visit={visit} />
		</article>
	)
}
