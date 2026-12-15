import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { PageHeader } from '@/shared/components/page-header'
import { ExaminationForm } from '@/features/exams/components/examination-form'
import { objectIdSchema } from '@/features/exams/schemas/examination-schema'
import { examTypesQueryOptions } from '@/features/exams/api/queries/exam-types-query'
import { useTranslation } from '@/features/language/hooks/use-translation'

export const Route = createFileRoute('/_authed/results/new')({
	validateSearch: z.object({ type: objectIdSchema.optional().catch(undefined) }),
	loader: ({ context }) => context.queryClient.query(examTypesQueryOptions()),
	component: NewResultPage,
})

function NewResultPage() {
	const { data: examTypes } = useSuspenseQuery(examTypesQueryOptions())
	const { type } = Route.useSearch()
	const { text } = useTranslation()

	return (
		<article className="page">
			<PageHeader
				eyebrow={text.newResult.eyebrow}
				title={text.newResult.title}
				description={text.newResult.description}
			/>
			<ExaminationForm examTypes={examTypes} source="MANUAL" defaultExamTypeId={type} />
		</article>
	)
}
