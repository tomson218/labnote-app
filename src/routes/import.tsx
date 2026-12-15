import type { ResultValue } from '@prisma/client'
import { createFileRoute } from '@tanstack/react-router'
import { ScanText } from 'lucide-react'
import { useState, type ChangeEvent } from 'react'
import { ExaminationForm } from '@/components/exam/examination-form'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { fetchExamTypes } from '@/features/exams/server'
import { acceptedFileTypes, findImporter } from '@/features/import/parsers'
import { detectExamType } from '@/features/import/parsers/text'

export const Route = createFileRoute('/import')({
  loader: () => fetchExamTypes(),
  component: ImportPage,
})

type Detection = { run: number; examTypeId: string; results: ResultValue[] }

const sample = `Hemoglobina 13,4 g/dl 12,0 - 16,0
Leukocyty 11,2 tys/µl 4,0 - 10,0
Płytki krwi 250 tys/µl 150 - 400`

function ImportPage() {
  const examTypes = Route.useLoaderData()
  const [text, setText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [detection, setDetection] = useState<Detection | null>(null)
  const canRead = text.trim() !== ''

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    const importer = findImporter(file)
    if (!importer) {
      setError(`Unsupported file: ${file.name}`)
      return
    }
    try {
      setText(await importer.extractText(file))
      setError(null)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not read the file.')
    }
  }

  function readResults() {
    const found = detectExamType(text, examTypes)
    if (!found) {
      setDetection(null)
      setError('No known parameters found. Each line should start with a parameter name.')
      return
    }
    setError(null)
    setDetection((previous) => ({
      run: (previous?.run ?? 0) + 1,
      examTypeId: found.examType.id,
      results: found.results,
    }))
  }

  return (
    <div className="page">
      <PageHeader
        eyebrow="Import"
        title="From a file"
        description="Upload a .txt export or paste the text of your lab report. We recognise the parameters, you check them, then save."
      />

      <section className="form-grid surface-pad">
        <div className="field sm:col-span-2">
          <Label htmlFor="report">Report text</Label>
          <Textarea
            id="report"
            rows={8}
            value={text}
            placeholder={sample}
            onChange={(event) => setText(event.target.value)}
            className="font-mono text-sm"
          />
        </div>
        <div className="field">
          <Label htmlFor="file">…or choose a file</Label>
          <Input id="file" type="file" accept={acceptedFileTypes} onChange={handleFile} />
          <p className="field-hint">Text files today. Photos and scans (OCR) are coming.</p>
        </div>
        <div className="actions items-end justify-end">
          <Button type="button" onClick={readResults} disabled={!canRead}>
            <ScanText /> Read results
          </Button>
        </div>
        {error && (
          <p role="alert" className="field-error sm:col-span-2">
            {error}
          </p>
        )}
      </section>

      {detection && (
        <ExaminationForm
          key={detection.run}
          examTypes={examTypes}
          source="TEXT"
          defaultExamTypeId={detection.examTypeId}
          knownResults={detection.results}
        />
      )}
    </div>
  )
}
