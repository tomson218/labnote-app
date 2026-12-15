import type { Examination } from '@prisma/client'
import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { PageHeader } from '@/shared/components/page-header'
import { ExaminationForm } from '@/features/exams/components/examination-form'
import { examTypesQueryOptions } from '@/features/exams/api/queries/exam-types-query'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { translateError } from '@/features/language/lib/translate-error'
import { ImportPanel } from '@/features/import/components/import-panel'
import { detectExamType } from '@/features/import/lib/detect-exam-type'
import { findImporter } from '@/features/import/lib/file-importers'

export const Route = createFileRoute('/_authed/import')({
	loader: ({ context }) => context.queryClient.query(examTypesQueryOptions()),
	component: ImportPage,
})

type Detection = Pick<Examination, 'examTypeId' | 'results'> & { attempt: number }

function errorCodeOf(error: unknown) {
	if (error instanceof Error) return error.message
	return 'readFailed'
}

function ImportPage() {
	const { data: examTypes } = useSuspenseQuery(examTypesQueryOptions())
	const { text } = useTranslation()
	const [reportText, setReportText] = useState('')
	const [errorCode, setErrorCode] = useState<string | null>(null)
	const [detection, setDetection] = useState<Detection | null>(null)
	const errorMessage = errorCode && translateError(text, errorCode)

	async function handleFile(file: File) {
		const importer = findImporter(file)
		if (!importer) {
			setErrorCode('unsupportedFile')
			return
		}
		try {
			setReportText(await importer.extractText(file))
			setErrorCode(null)
		} catch (error) {
			setErrorCode(errorCodeOf(error))
		}
	}

	function handleRead() {
		const found = detectExamType(reportText, examTypes)
		if (!found) {
			setDetection(null)
			setErrorCode('nothingFound')
			return
		}
		setErrorCode(null)
		setDetection((previous) => ({
			attempt: (previous?.attempt ?? 0) + 1,
			examTypeId: found.examType.id,
			results: found.results,
		}))
	}

	return (
		<article className="page">
			<PageHeader
				eyebrow={text.importPage.eyebrow}
				title={text.importPage.title}
				description={text.importPage.description}
			/>
			<ImportPanel
				reportText={reportText}
				errorMessage={errorMessage}
				onReportTextChange={setReportText}
				onFileChange={handleFile}
				onRead={handleRead}
			/>
			{detection && (
				<ExaminationForm
					key={detection.attempt}
					examTypes={examTypes}
					source="TEXT"
					defaultExamTypeId={detection.examTypeId}
					knownResults={detection.results}
				/>
			)}
		</article>
	)
}
