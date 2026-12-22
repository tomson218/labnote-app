import type { ExamType } from '@prisma/client'
import { useSuspenseQuery } from '@tanstack/react-query'
import { Link, createFileRoute } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { z } from 'zod'
import { EmptyState } from '@/shared/components/empty-state'
import { PageHeader } from '@/shared/components/page-header'
import { Button } from '@/shared/ui/button'
import { Label } from '@/shared/ui/label'
import { ExamTypeSelect } from '@/features/exams/components/exam-type-select'
import { ExaminationList } from '@/features/exams/components/examination-list'
import { objectIdSchema } from '@/shared/lib/validation'
import { examTypesQueryOptions } from '@/features/exams/api/queries/exam-types-query'
import { examinationsQueryOptions } from '@/features/exams/api/queries/examinations-query'
import { useTranslation } from '@/features/language/hooks/use-translation'

/** `?type=` filters by exam type; `?deleted=true` is set after deleting an examination, to confirm it. */
const searchSchema = z.object({
	type: objectIdSchema.optional().catch(undefined),
	deleted: z.boolean().optional().catch(undefined),
})

export const Route = createFileRoute('/_authed/results/')({
	validateSearch: searchSchema,
	loaderDeps: ({ search }) => ({ examTypeId: search.type }),
	loader: ({ context, deps }) =>
		Promise.all([
			context.queryClient.query(examinationsQueryOptions(deps)),
			context.queryClient.query(examTypesQueryOptions()),
		]),
	component: ResultsPage,
})

function ResultsPage() {
	const { type, deleted } = Route.useSearch()
	const { data: examinations } = useSuspenseQuery(examinationsQueryOptions({ examTypeId: type }))
	const { data: examTypes } = useSuspenseQuery(examTypesQueryOptions())
	const navigate = Route.useNavigate()
	const { text } = useTranslation()
	const isEmpty = examinations.length === 0

	function handleExamTypeFilterChange(examTypeId: ExamType['id']) {
		navigate({ search: { type: examTypeId || undefined } })
	}

	return (
		<article className="page">
			<PageHeader
				eyebrow={text.results.eyebrow}
				title={text.results.title}
				description={text.results.description}
				actions={
					<Button asChild>
						<Link to="/results/new" search={{ type }}>
							<Plus /> {text.common.addResult}
						</Link>
					</Button>
				}
			/>

			{deleted && (
				<p role="status" className="notice">
					{text.results.deleted}
				</p>
			)}

			<p className="field max-w-sm">
				<Label htmlFor="filter">{text.results.filter}</Label>
				<ExamTypeSelect
					id="filter"
					examTypes={examTypes}
					value={type ?? ''}
					placeholder={text.results.allExaminations}
					onChange={handleExamTypeFilterChange}
				/>
			</p>

			{isEmpty ? (
				<EmptyState title={text.results.emptyTitle} description={text.results.emptyDescription} />
			) : (
				<ExaminationList examinations={examinations} />
			)}
		</article>
	)
}
