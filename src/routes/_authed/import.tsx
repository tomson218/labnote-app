import type { ResultValue } from '@prisma/client'
import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { PageHeader } from '@/components/page-header'
import { ExaminationForm } from '@/features/exams/components/examination-form'
import { examTypesQueryOptions } from '@/features/exams/queries/exam-type-queries'
import { ImportPanel } from '@/features/import/components/import-panel'
import { detectExamType } from '@/features/import/lib/detect-exam-type'
import { OCR_NOT_AVAILABLE, findImporter } from '@/features/import/lib/file-importers'

export const Route = createFileRoute('/_authed/import')({
	loader: ({ context }) => context.queryClient.query(examTypesQueryOptions()),
	component: ImportPage,
})

type Detection = { attempt: number; examTypeId: string; results: ResultValue[] }

const errorMessages: Record<string, string> = {
	[OCR_NOT_AVAILABLE]: 'Reading photos is not available yet — paste the text instead.',
	unsupportedFile: 'This file type is not supported.',
	nothingFound: 'No known parameters found. Each line should start with a parameter name.',
	readFailed: 'Could not read the file.',
}

function errorCodeOf(error: unknown) {
	if (error instanceof Error) return error.message
	return 'readFailed'
}

function messageFor(errorCode: string | null) {
	if (!errorCode) return null
	return errorMessages[errorCode] ?? errorCode
}

function ImportPage() {
	const { data: examTypes } = useSuspenseQuery(examTypesQueryOptions())
	const [text, setText] = useState('')
	const [errorCode, setErrorCode] = useState<string | null>(null)
	const [detection, setDetection] = useState<Detection | null>(null)

	async function handleFile(file: File) {
		const importer = findImporter(file)
		if (!importer) {
			setErrorCode('unsupportedFile')
			return
		}
		try {
			setText(await importer.extractText(file))
			setErrorCode(null)
		} catch (error) {
			setErrorCode(errorCodeOf(error))
		}
	}

	function handleRead() {
		const found = detectExamType(text, examTypes)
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
				eyebrow="Import"
				title="From a file"
				description="Upload a .txt export or paste the text of your lab report. We recognise the parameters, you check them, then save."
			/>
			<ImportPanel
				text={text}
				errorMessage={messageFor(errorCode)}
				onTextChange={setText}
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
