import { createFileRoute } from '@tanstack/react-router'
import { PageHeader } from '@/components/page-header'
import { ExamCategorySection } from '@/features/exams/components/exam-category-section'
import { fetchExamTypes } from '@/features/exams/server/exam-type-functions'
import type { ExamTypeWithParameters } from '@/features/exams/types/exam-types'

export const Route = createFileRoute('/catalog')({
	loader: () => fetchExamTypes(),
	component: CatalogPage,
})

function groupByCategory(examTypes: ExamTypeWithParameters[]) {
	return [...Map.groupBy(examTypes, ({ category }) => category)]
}

function CatalogPage() {
	const examTypes = Route.useLoaderData()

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
