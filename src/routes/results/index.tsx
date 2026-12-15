import { Link, createFileRoute } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { z } from 'zod'
import { EmptyState } from '@/components/empty-state'
import { ExamTypeSelect } from '@/components/exam/exam-type-select'
import { ExaminationList } from '@/components/exam/examination-list'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { objectIdSchema } from '@/features/exams/schema'
import { fetchExaminations, fetchExamTypes } from '@/features/exams/server'

const searchSchema = z.object({ type: objectIdSchema.optional().catch(undefined) })

export const Route = createFileRoute('/results/')({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => ({ examTypeId: search.type }),
  loader: async ({ deps }) => {
    const [examinations, examTypes] = await Promise.all([
      fetchExaminations({ data: deps }),
      fetchExamTypes(),
    ])
    return { examinations, examTypes }
  },
  component: Results,
})

function Results() {
  const { examinations, examTypes } = Route.useLoaderData()
  const { type } = Route.useSearch()
  const navigate = Route.useNavigate()
  const isEmpty = examinations.length === 0

  const addButton = (
    <Button asChild>
      <Link to="/results/new" search={{ type }}>
        <Plus /> Add result
      </Link>
    </Button>
  )

  return (
    <div className="page">
      <PageHeader
        eyebrow="History"
        title="Results"
        description="All your examinations, newest first."
        actions={addButton}
      />

      <div className="field max-w-sm">
        <Label htmlFor="filter">Filter by examination</Label>
        <ExamTypeSelect
          id="filter"
          examTypes={examTypes}
          value={type ?? ''}
          placeholder="All examinations"
          onChange={(id) => navigate({ search: { type: id || undefined } })}
        />
      </div>

      {isEmpty ? (
        <EmptyState title="Nothing here yet" description="No examinations match this filter." />
      ) : (
        <ExaminationList examinations={examinations} />
      )}
    </div>
  )
}
