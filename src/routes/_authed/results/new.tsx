import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { PageHeader } from '@/shared/components/page-header'
import { ExaminationForm } from '@/features/exams/components/examination-form'
import { objectIdSchema } from '@/features/exams/schemas/examination-schema'
import { examTypesQueryOptions } from '@/features/exams/queries/exam-type-queries'
import { useI18n } from '@/features/i18n/hooks/use-i18n'

export const Route = createFileRoute('/_authed/results/new')({
	validateSearch: z.object({ type: objectIdSchema.optional().catch(undefined) }),
	loader: ({ context }) => context.queryClient.query(examTypesQueryOptions()),
	component: NewResultPage,
})

function NewResultPage() {
	const { data: examTypes } = useSuspenseQuery(examTypesQueryOptions())
	const { type } = Route.useSearch()
	const { t } = useI18n()

	return (
		<article className="page">
			<PageHeader eyebrow={t.newResult.eyebrow} title={t.newResult.title} description={t.newResult.description} />
			<ExaminationForm examTypes={examTypes} source="MANUAL" defaultExamTypeId={type} />
		</article>
	)
}
