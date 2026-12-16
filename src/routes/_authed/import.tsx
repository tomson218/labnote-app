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

type Detection = Pick<Examination, 'examTypeId' | 'results' | 'source'> & { attempt: number }

function errorCodeOf(error: unknown) {
	if (error instanceof Error) return error.message
	return 'readFailed'
}

function ImportPage() {
	const { data: examTypes } = useSuspenseQuery(examTypesQueryOptions())
	const { text } = useTranslation()
	const [reportText, setReportText] = useState('')
	const [source, setSource] = useState<Examination['source']>('TEXT')
	const [readingProgress, setReadingProgress] = useState<number | null>(null)
	const [errorCode, setErrorCode] = useState<string | null>(null)
	const [detection, setDetection] = useState<Detection | null>(null)
	const errorMessage = errorCode && translateError(text, errorCode)

	/** Finds the examination and its values in the text and opens the form to check them. */
	function readReport(textToRead: string, readFrom: Examination['source']) {
		const found = detectExamType(textToRead, examTypes)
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
			source: readFrom,
		}))
	}

	async function handleFileChange(file: File) {
		const importer = findImporter(file)
		if (!importer) {
			setErrorCode('unsupportedFile')
			return
		}
		setErrorCode(null)
		setReadingProgress(0)
		try {
			const extractedText = await importer.extractText(file, setReadingProgress)
			setReportText(extractedText)
			setSource(importer.source)
			readReport(extractedText, importer.source)
		} catch (error) {
			setErrorCode(errorCodeOf(error))
		} finally {
			setReadingProgress(null)
		}
	}

	function handleReportTextChange(typedText: string) {
		setReportText(typedText)
		setSource('TEXT')
	}

	function handleReadClick() {
		readReport(reportText, source)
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
				readingProgress={readingProgress}
				errorMessage={errorMessage}
				onReportTextChange={handleReportTextChange}
				onFileChange={handleFileChange}
				onRead={handleReadClick}
			/>
			{detection && (
				<ExaminationForm
					key={detection.attempt}
					examTypes={examTypes}
					source={detection.source}
					defaultExamTypeId={detection.examTypeId}
					knownResults={detection.results}
				/>
			)}
		</article>
	)
}
