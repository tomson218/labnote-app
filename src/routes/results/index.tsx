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
import { fetchExamTypes } from '@/features/exams/server/exam-type-functions'
import { fetchExaminations } from '@/features/exams/server/examination-functions'

const searchSchema = z.object({ type: objectIdSchema.optional().catch(undefined) })

export const Route = createFileRoute('/results/')({
	validateSearch: searchSchema,
	loaderDeps: ({ search }) => ({ examTypeId: search.type }),
	loader: async ({ deps }) => {
		const [examinations, examTypes] = await Promise.all([fetchExaminations({ data: deps }), fetchExamTypes()])
		return { examinations, examTypes }
	},
	component: ResultsPage,
})

function ResultsPage() {
	const { examinations, examTypes } = Route.useLoaderData()
	const { type } = Route.useSearch()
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
