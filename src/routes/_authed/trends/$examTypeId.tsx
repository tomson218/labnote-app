import type { ExamType } from '@prisma/client'
import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute, notFound } from '@tanstack/react-router'
import { EmptyState } from '@/shared/components/empty-state'
import { PageHeader } from '@/shared/components/page-header'
import { examTypesQueryOptions } from '@/features/exams/api/queries/exam-types-query'
import { examinationsQueryOptions } from '@/features/exams/api/queries/examinations-query'
import type { ExamTypeWithParameters } from '@/features/exams/types/exam-types'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { ParameterTrendCard } from '@/features/trends/components/parameter-trend-card'
import { buildParameterTrends } from '@/features/trends/lib/parameter-trends'
import { useCatalogNames } from '@/features/exams/hooks/use-catalog-names'

function findExamType(examTypes: ExamTypeWithParameters[], examTypeId: ExamType['id']) {
	const examType = examTypes.find(({ id }) => id === examTypeId)
	if (!examType) throw notFound()
	return examType
}

export const Route = createFileRoute('/_authed/trends/$examTypeId')({
	loader: async ({ context, params }) => {
		const [examTypes] = await Promise.all([
			context.queryClient.query(examTypesQueryOptions()),
			context.queryClient.query(examinationsQueryOptions({ examTypeId: params.examTypeId })),
		])
		findExamType(examTypes, params.examTypeId)
	},
	component: ExamTypeTrendsPage,
})

function ExamTypeTrendsPage() {
	const { text } = useTranslation()
	const { examTypeName } = useCatalogNames()
	const { examTypeId } = Route.useParams()
	const { data: examTypes } = useSuspenseQuery(examTypesQueryOptions())
	const { data: examinations } = useSuspenseQuery(examinationsQueryOptions({ examTypeId }))
	const examType = findExamType(examTypes, examTypeId)
	const trends = buildParameterTrends(examType.parameters, examinations)
	const isEmpty = trends.length === 0

	return (
		<article className="page">
			<PageHeader
				eyebrow={text.trends.eyebrow}
				title={examTypeName(examType)}
				description={text.trends.disclaimer}
			/>
			{isEmpty && <EmptyState title={text.trends.emptyTitle} description={text.trends.emptyDescription} />}
			{trends.map((trend) => (
				<ParameterTrendCard key={trend.key} trend={trend} />
			))}
		</article>
	)
}
