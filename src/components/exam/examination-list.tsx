import { Link } from '@tanstack/react-router'
import { ChevronRight } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { countOutOfRange } from '@/features/exams/flags'
import type { ExaminationListItem } from '@/features/exams/types'
import { formatDate } from '@/lib/format'

function ExaminationItem({ examination }: { examination: ExaminationListItem }) {
  const outOfRange = countOutOfRange(examination.results)
  const allGood = outOfRange === 0
  return (
    <li>
      <Link
        to="/results/$id"
        params={{ id: examination.id }}
        className="group flex items-center gap-4 surface p-5 transition-colors hover:border-primary/40"
      >
        <article className="flex flex-1 flex-col gap-1">
          <p className="eyebrow">{examination.examType.category}</p>
          <h3 className="text-2xl">{examination.examType.name}</h3>
          <p className="text-sm text-muted-foreground">
            <time dateTime={examination.takenAt.toISOString()}>
              {formatDate(examination.takenAt)}
            </time>
            {examination.lab && <span> · {examination.lab}</span>}
          </p>
        </article>
        {allGood ? (
          <Badge variant="outline">{examination.results.length} in range</Badge>
        ) : (
          <Badge className="bg-flag-high/15 text-flag-high">{outOfRange} out of range</Badge>
        )}
        <ChevronRight className="size-5 text-muted-foreground transition-transform group-hover:translate-x-1" />
      </Link>
    </li>
  )
}

export function ExaminationList({ examinations }: { examinations: ExaminationListItem[] }) {
  return (
    <ul className="flex flex-col gap-3" aria-label="Examinations">
      {examinations.map((examination) => (
        <ExaminationItem key={examination.id} examination={examination} />
      ))}
    </ul>
  )
}
