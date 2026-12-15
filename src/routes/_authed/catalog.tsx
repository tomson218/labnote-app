import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { PageHeader } from '@/shared/components/page-header'
import { ExamCategorySection } from '@/features/exams/components/exam-category-section'
import { examTypesQueryOptions } from '@/features/exams/api/queries/exam-types-query'
import type { ExamTypeWithParameters } from '@/features/exams/types/exam-types'
import { useTranslation } from '@/features/language/hooks/use-translation'

export const Route = createFileRoute('/_authed/catalog')({
	loader: ({ context }) => context.queryClient.query(examTypesQueryOptions()),
	component: CatalogPage,
})

function groupByCategory(examTypes: ExamTypeWithParameters[]) {
	return [...Map.groupBy(examTypes, ({ category }) => category)]
}

function CatalogPage() {
	const { data: examTypes } = useSuspenseQuery(examTypesQueryOptions())
	const { text } = useTranslation()

	return (
		<article className="page">
			<PageHeader
				eyebrow={text.catalog.eyebrow}
				title={text.catalog.title}
				description={text.catalog.description}
			/>
			{groupByCategory(examTypes).map(([category, items]) => (
				<ExamCategorySection key={category} category={category} examTypes={items} />
			))}
		</article>
	)
}
