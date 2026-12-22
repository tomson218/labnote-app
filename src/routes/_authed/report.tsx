import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { EmptyState } from '@/shared/components/empty-state'
import { PageHeader } from '@/shared/components/page-header'
import { examTypesQueryOptions } from '@/features/exams/api/queries/exam-types-query'
import { examinationsQueryOptions } from '@/features/exams/api/queries/examinations-query'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { PrintButton } from '@/features/report/components/print-button'
import { ReportPicker } from '@/features/report/components/report-picker'
import { ReportSheet } from '@/features/report/components/report-sheet'
import { findVisit, pickExaminations } from '@/features/report/lib/report-selection'
import { reportSearchSchema } from '@/features/report/schemas/report-search-schema'
import { visitsQueryOptions } from '@/features/visits/api/queries/visits-query'

export const Route = createFileRoute('/_authed/report')({
	validateSearch: reportSearchSchema,
	loader: ({ context }) =>
		Promise.all([
			context.queryClient.query(examinationsQueryOptions()),
			context.queryClient.query(visitsQueryOptions()),
			context.queryClient.query(examTypesQueryOptions()),
		]),
	component: ReportPage,
})

function ReportPage() {
	const { text } = useTranslation()
	const search = Route.useSearch()
	const { user } = Route.useRouteContext()
	const { data: examinations } = useSuspenseQuery(examinationsQueryOptions())
	const { data: visits } = useSuspenseQuery(visitsQueryOptions())
	const picked = pickExaminations(examinations, search.ids)
	const visit = findVisit(visits, search.visit)
	const hasPicked = picked.length > 0

	return (
		<article className="page">
			<PageHeader
				eyebrow={text.report.eyebrow}
				title={text.report.title}
				description={text.report.description}
				actions={hasPicked && <PrintButton />}
			/>
			<ReportPicker key={JSON.stringify(search)} examinations={examinations} visits={visits} search={search} />
			{!hasPicked && <EmptyState title={text.report.emptyTitle} description={text.report.emptyDescription} />}
			{hasPicked && (
				<ReportSheet patientName={user.name} examinations={picked} visit={visit} generatedAt={new Date()} />
			)}
		</article>
	)
}
