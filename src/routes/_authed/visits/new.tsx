import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { PageHeader } from '@/shared/components/page-header'
import { examinationsQueryOptions } from '@/features/exams/queries/examination-queries'
import { useI18n } from '@/features/i18n/hooks/use-i18n'
import { VisitForm } from '@/features/visits/components/visit-form'

export const Route = createFileRoute('/_authed/visits/new')({
	loader: ({ context }) => context.queryClient.query(examinationsQueryOptions()),
	component: NewVisitPage,
})

function NewVisitPage() {
	const { t } = useI18n()
	const { data: examinations } = useSuspenseQuery(examinationsQueryOptions())

	return (
		<article className="page">
			<PageHeader eyebrow={t.visits.newEyebrow} title={t.visits.newTitle} />
			<VisitForm examinations={examinations} />
		</article>
	)
}
