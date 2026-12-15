import { Link, createFileRoute } from '@tanstack/react-router'
import { FileUp, Plus } from 'lucide-react'
import { EmptyState } from '@/components/empty-state'
import { ExaminationList } from '@/components/exam/examination-list'
import { Button } from '@/components/ui/button'
import { countOutOfRange } from '@/features/exams/flags'
import { fetchExaminations } from '@/features/exams/server'

export const Route = createFileRoute('/')({
  loader: () => fetchExaminations({ data: {} }),
  component: Overview,
})

function Overview() {
  const examinations = Route.useLoaderData()
  const recent = examinations.slice(0, 5)
  const flagged = examinations.reduce((sum, exam) => sum + countOutOfRange(exam.results), 0)
  const isEmpty = examinations.length === 0

  return (
    <div className="page">
      <section className="hero">
        <p className="eyebrow">Your lab notebook</p>
        <h1 className="page-title mt-3 max-w-2xl">
          Every result, <em className="text-primary">beautifully</em> in one place.
        </h1>
        <p className="lede mt-4">
          Keep your blood work and other examinations, compare them with reference ranges and see
          what changed over time.
        </p>
        <div className="actions mt-8">
          <Button asChild size="lg">
            <Link to="/results/new">
              <Plus /> Add result
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/import">
              <FileUp /> Import from file
            </Link>
          </Button>
        </div>
      </section>

      <section className="card-grid" aria-label="Summary">
        <article className="stat">
          <span className="stat-value">{examinations.length}</span>
          <span className="stat-label">Examinations</span>
        </article>
        <article className="stat">
          <span className="stat-value text-flag-high">{flagged}</span>
          <span className="stat-label">Values out of range</span>
        </article>
        <article className="stat">
          <span className="stat-value">{new Set(examinations.map((e) => e.examType.id)).size}</span>
          <span className="stat-label">Kinds of tests</span>
        </article>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="section-title">Recent</h2>
        {isEmpty ? (
          <EmptyState
            title="No results yet"
            description="Add your first examination by hand or import it from a text file."
          />
        ) : (
          <ExaminationList examinations={recent} />
        )}
      </section>
    </div>
  )
}
