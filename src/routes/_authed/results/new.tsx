import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { PageHeader } from '@/components/page-header'
import { ExaminationForm } from '@/features/exams/components/examination-form'
import { objectIdSchema } from '@/features/exams/schemas/examination-schema'
import { examTypesQueryOptions } from '@/features/exams/queries/exam-type-queries'

export const Route = createFileRoute('/_authed/results/new')({
	validateSearch: z.object({ type: objectIdSchema.optional().catch(undefined) }),
	loader: ({ context }) => context.queryClient.query(examTypesQueryOptions()),
	component: NewResultPage,
})

function NewResultPage() {
	const { data: examTypes } = useSuspenseQuery(examTypesQueryOptions())
	const { type } = Route.useSearch()

	return (
		<article className="page">
			<PageHeader
				eyebrow="New entry"
				title="Add result"
				description="Copy the values from your lab report. Reference ranges are prefilled — adjust them if your lab prints different ones."
			/>
			<ExaminationForm examTypes={examTypes} source="MANUAL" defaultExamTypeId={type} />
		</article>
	)
}
