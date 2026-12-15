import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { PageHeader } from '@/shared/components/page-header'
import { ExamCategorySection } from '@/features/exams/components/exam-category-section'
import { examTypesQueryOptions } from '@/features/exams/queries/exam-type-queries'
import type { ExamTypeWithParameters } from '@/features/exams/types/exam-types'
import { useI18n } from '@/features/i18n/hooks/use-i18n'

export const Route = createFileRoute('/_authed/catalog')({
	loader: ({ context }) => context.queryClient.query(examTypesQueryOptions()),
	component: CatalogPage,
})

function groupByCategory(examTypes: ExamTypeWithParameters[]) {
	return [...Map.groupBy(examTypes, ({ category }) => category)]
}

function CatalogPage() {
	const { data: examTypes } = useSuspenseQuery(examTypesQueryOptions())
	const { t } = useI18n()

	return (
		<article className="page">
			<PageHeader eyebrow={t.catalog.eyebrow} title={t.catalog.title} description={t.catalog.description} />
			{groupByCategory(examTypes).map(([category, items]) => (
				<ExamCategorySection key={category} category={category} examTypes={items} />
			))}
		</article>
	)
}
