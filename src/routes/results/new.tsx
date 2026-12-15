import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { ExaminationForm } from '@/components/exam/examination-form'
import { PageHeader } from '@/components/page-header'
import { objectIdSchema } from '@/features/exams/schema'
import { fetchExamTypes } from '@/features/exams/server'

export const Route = createFileRoute('/results/new')({
  validateSearch: z.object({ type: objectIdSchema.optional().catch(undefined) }),
  loader: () => fetchExamTypes(),
  component: NewResult,
})

function NewResult() {
  const examTypes = Route.useLoaderData()
  const { type } = Route.useSearch()

  return (
    <div className="page">
      <PageHeader
        eyebrow="New entry"
        title="Add result"
        description="Copy the values from your lab report. Reference ranges are prefilled — adjust them if your lab prints different ones."
      />
      <ExaminationForm examTypes={examTypes} source="MANUAL" defaultExamTypeId={type} />
    </div>
  )
}
