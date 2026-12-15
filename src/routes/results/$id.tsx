import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { ResultsTable } from '@/components/exam/results-table'
import { PageHeader } from '@/components/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { fetchExamination, removeExamination } from '@/features/exams/server'
import { formatDate } from '@/lib/format'

export const Route = createFileRoute('/results/$id')({
  loader: ({ params }) => fetchExamination({ data: params.id }),
  component: ExaminationDetail,
})

const sourceLabels = {
  MANUAL: 'Entered by hand',
  TEXT: 'Imported from text',
  IMAGE: 'Imported from photo',
}

function ExaminationDetail() {
  const examination = Route.useLoaderData()
  const navigate = useNavigate()
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    if (!window.confirm('Delete this examination? This cannot be undone.')) return
    setDeleting(true)
    await removeExamination({ data: examination.id })
    await navigate({ to: '/results' })
  }

  const deleteButton = (
    <Button variant="outline" onClick={handleDelete} disabled={deleting}>
      <Trash2 /> Delete
    </Button>
  )

  return (
    <article className="page">
      <PageHeader
        eyebrow={examination.examType.category}
        title={examination.examType.name}
        actions={deleteButton}
      />

      <dl className="card-grid">
        <div className="stat">
          <dt className="stat-label">Date taken</dt>
          <dd className="text-2xl">
            <time dateTime={examination.takenAt.toISOString()}>
              {formatDate(examination.takenAt)}
            </time>
          </dd>
        </div>
        <div className="stat">
          <dt className="stat-label">Laboratory</dt>
          <dd className="text-2xl">{examination.lab ?? '—'}</dd>
        </div>
        <div className="stat">
          <dt className="stat-label">Source</dt>
          <dd>
            <Badge variant="secondary">{sourceLabels[examination.source]}</Badge>
          </dd>
        </div>
      </dl>

      <section className="flex flex-col gap-4 surface-pad">
        <h2 className="section-title">Results</h2>
        <ResultsTable results={examination.results} />
      </section>

      {examination.notes && (
        <section className="surface-pad">
          <h2 className="section-title mb-2">Notes</h2>
          <p className="whitespace-pre-line text-muted-foreground">{examination.notes}</p>
        </section>
      )}
    </article>
  )
}
