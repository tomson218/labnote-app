import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { EmptyState } from '@/shared/components/empty-state'
import { PageHeader } from '@/shared/components/page-header'
import { examinationsQueryOptions } from '@/features/exams/queries/examination-queries'
import { useI18n } from '@/features/i18n/hooks/use-i18n'
import { PrintButton } from '@/features/report/components/print-button'
import { ReportPicker } from '@/features/report/components/report-picker'
import { ReportSheet } from '@/features/report/components/report-sheet'
import { findVisit, pickExaminations } from '@/features/report/lib/report-selection'
import { reportSearchSchema } from '@/features/report/schemas/report-search-schema'
import { visitsQueryOptions } from '@/features/visits/queries/visit-queries'

export const Route = createFileRoute('/_authed/report')({
	validateSearch: reportSearchSchema,
	loader: ({ context }) =>
		Promise.all([
			context.queryClient.query(examinationsQueryOptions()),
			context.queryClient.query(visitsQueryOptions()),
		]),
	component: ReportPage,
})

function ReportPage() {
	const { t } = useI18n()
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
				eyebrow={t.report.eyebrow}
				title={t.report.title}
				description={t.report.description}
				actions={hasPicked && <PrintButton />}
			/>
			<ReportPicker key={JSON.stringify(search)} examinations={examinations} visits={visits} search={search} />
			{!hasPicked && <EmptyState title={t.report.emptyTitle} description={t.report.emptyDescription} />}
			{hasPicked && (
				<ReportSheet patientName={user.name} examinations={picked} visit={visit} generatedAt={new Date()} />
			)}
		</article>
	)
}
