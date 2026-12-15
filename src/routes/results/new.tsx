import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { PageHeader } from '@/components/page-header'
import { ExaminationForm } from '@/features/exams/components/examination-form'
import { objectIdSchema } from '@/features/exams/schemas/examination-schema'
import { fetchExamTypes } from '@/features/exams/server/exam-type-functions'

export const Route = createFileRoute('/results/new')({
	validateSearch: z.object({ type: objectIdSchema.optional().catch(undefined) }),
	loader: () => fetchExamTypes(),
	component: NewResultPage,
})

function NewResultPage() {
	const examTypes = Route.useLoaderData()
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
