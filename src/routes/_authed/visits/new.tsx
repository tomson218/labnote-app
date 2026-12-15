import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { PageHeader } from '@/shared/components/page-header'
import { examinationsQueryOptions } from '@/features/exams/api/queries/examinations-query'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { VisitForm } from '@/features/visits/components/visit-form'

export const Route = createFileRoute('/_authed/visits/new')({
	loader: ({ context }) => context.queryClient.query(examinationsQueryOptions()),
	component: NewVisitPage,
})

function NewVisitPage() {
	const { text } = useTranslation()
	const { data: examinations } = useSuspenseQuery(examinationsQueryOptions())

	return (
		<article className="page">
			<PageHeader eyebrow={text.visits.newEyebrow} title={text.visits.newTitle} />
			<VisitForm examinations={examinations} />
		</article>
	)
}
