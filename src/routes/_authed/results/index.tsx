import { useSuspenseQuery } from '@tanstack/react-query'
import { Link, createFileRoute } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { z } from 'zod'
import { EmptyState } from '@/components/empty-state'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { ExamTypeSelect } from '@/features/exams/components/exam-type-select'
import { ExaminationList } from '@/features/exams/components/examination-list'
import { objectIdSchema } from '@/features/exams/schemas/examination-schema'
import { examTypesQueryOptions } from '@/features/exams/queries/exam-type-queries'
import { examinationsQueryOptions } from '@/features/exams/queries/examination-queries'

const searchSchema = z.object({ type: objectIdSchema.optional().catch(undefined) })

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
	const { type } = Route.useSearch()
	const { data: examinations } = useSuspenseQuery(examinationsQueryOptions({ examTypeId: type }))
	const { data: examTypes } = useSuspenseQuery(examTypesQueryOptions())
	const navigate = Route.useNavigate()
	const isEmpty = examinations.length === 0

	function handleFilterChange(examTypeId: string) {
		navigate({ search: { type: examTypeId || undefined } })
	}

	return (
		<article className="page">
			<PageHeader
				eyebrow="History"
				title="Results"
				description="All your examinations, newest first."
				actions={
					<Button asChild>
						<Link to="/results/new" search={{ type }}>
							<Plus /> Add result
						</Link>
					</Button>
				}
			/>

			<p className="field max-w-sm">
				<Label htmlFor="filter">Filter by examination</Label>
				<ExamTypeSelect
					id="filter"
					examTypes={examTypes}
					value={type ?? ''}
					placeholder="All examinations"
					onChange={handleFilterChange}
				/>
			</p>

			{isEmpty ? (
				<EmptyState title="Nothing here yet" description="No examinations match this filter." />
			) : (
				<ExaminationList examinations={examinations} />
			)}
		</article>
	)
}
