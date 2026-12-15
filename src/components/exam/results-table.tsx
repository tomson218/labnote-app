import type { ResultValue } from '@prisma/client'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { flagFor, formatRange } from '@/features/exams/flags'
import { formatNumber } from '@/lib/format'
import { FlagBadge } from './flag-badge'
import { RangeMeter } from './range-meter'

function ResultRow({ result }: { result: ResultValue }) {
  const flag = flagFor(result)
  return (
    <TableRow data-testid={`result-${result.key}`}>
      <TableCell className="font-medium">{result.name}</TableCell>
      <TableCell className="num">
        <data value={result.value}>{formatNumber(result.value)}</data>
      </TableCell>
      <TableCell className="text-muted-foreground">{result.unit}</TableCell>
      <TableCell className="num text-muted-foreground">{formatRange(result)}</TableCell>
      <TableCell>
        <RangeMeter result={result} />
      </TableCell>
      <TableCell>
        <FlagBadge flag={flag} />
      </TableCell>
    </TableRow>
  )
}

export function ResultsTable({ results }: { results: ResultValue[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Parameter</TableHead>
          <TableHead className="num">Value</TableHead>
          <TableHead>Unit</TableHead>
          <TableHead className="num">Reference</TableHead>
          <TableHead>
            <span className="sr-only">Range</span>
          </TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {results.map((result) => (
          <ResultRow key={result.key} result={result} />
        ))}
      </TableBody>
    </Table>
  )
}
