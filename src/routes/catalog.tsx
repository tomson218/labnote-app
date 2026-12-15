import { Link, createFileRoute } from '@tanstack/react-router'
import type { ParameterDef } from '@prisma/client'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { formatRange } from '@/features/exams/flags'
import { fetchExamTypes } from '@/features/exams/server'
import type { ExamTypeWithParameters } from '@/features/exams/types'

export const Route = createFileRoute('/catalog')({
  loader: () => fetchExamTypes(),
  component: Catalog,
})

function ParameterLine({ parameter }: { parameter: ParameterDef }) {
  return (
    <li className="flex justify-between gap-4 border-t py-2 text-sm first:border-t-0">
      <span>{parameter.name}</span>
      <span className="num text-muted-foreground">
        {formatRange(parameter)} {parameter.unit}
      </span>
    </li>
  )
}

function ExamTypeCard({ examType }: { examType: ExamTypeWithParameters }) {
  return (
    <article className="flex flex-col gap-4 surface-pad">
      <header>
        <p className="eyebrow">{examType.code}</p>
        <h3 className="text-2xl">{examType.name}</h3>
      </header>
      <ul className="flex-1">
        {examType.parameters.map((parameter) => (
          <ParameterLine key={parameter.key} parameter={parameter} />
        ))}
      </ul>
      <Button asChild variant="secondary" size="sm" className="self-start">
        <Link to="/results/new" search={{ type: examType.id }}>
          Add result
        </Link>
      </Button>
    </article>
  )
}

function Catalog() {
  const examTypes = Route.useLoaderData()
  const groups = [...Map.groupBy(examTypes, (examType) => examType.category)]

  return (
    <div className="page">
      <PageHeader
        eyebrow="Catalogue"
        title="Examinations"
        description="Common lab tests with generic adult reference ranges. Your lab report's ranges always take precedence."
      />
      {groups.map(([category, items]) => (
        <section key={category} className="flex flex-col gap-4">
          <h2 className="section-title">{category}</h2>
          <div className="card-grid">
            {items.map((examType) => (
              <ExamTypeCard key={examType.id} examType={examType} />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
