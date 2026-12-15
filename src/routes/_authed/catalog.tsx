import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { PageHeader } from '@/components/page-header'
import { ExamCategorySection } from '@/features/exams/components/exam-category-section'
import { examTypesQueryOptions } from '@/features/exams/queries/exam-type-queries'
import type { ExamTypeWithParameters } from '@/features/exams/types/exam-types'

export const Route = createFileRoute('/_authed/catalog')({
	loader: ({ context }) => context.queryClient.query(examTypesQueryOptions()),
	component: CatalogPage,
})

function groupByCategory(examTypes: ExamTypeWithParameters[]) {
	return [...Map.groupBy(examTypes, ({ category }) => category)]
}

function CatalogPage() {
	const { data: examTypes } = useSuspenseQuery(examTypesQueryOptions())

	return (
		<article className="page">
			<PageHeader
				eyebrow="Catalogue"
				title="Examinations"
				description="Common lab tests with generic adult reference ranges. Your lab report's ranges always take precedence."
			/>
			{groupByCategory(examTypes).map(([category, items]) => (
				<ExamCategorySection key={category} category={category} examTypes={items} />
			))}
		</article>
	)
}
