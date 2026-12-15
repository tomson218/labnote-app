import type { ResultValue } from '@prisma/client'
import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { PageHeader } from '@/shared/components/page-header'
import { ExaminationForm } from '@/features/exams/components/examination-form'
import { examTypesQueryOptions } from '@/features/exams/queries/exam-type-queries'
import { useI18n } from '@/features/i18n/hooks/use-i18n'
import { errorText } from '@/features/i18n/lib/error-text'
import { ImportPanel } from '@/features/import/components/import-panel'
import { detectExamType } from '@/features/import/lib/detect-exam-type'
import { findImporter } from '@/features/import/lib/file-importers'

export const Route = createFileRoute('/_authed/import')({
	loader: ({ context }) => context.queryClient.query(examTypesQueryOptions()),
	component: ImportPage,
})

type Detection = { attempt: number; examTypeId: string; results: ResultValue[] }

function errorCodeOf(error: unknown) {
	if (error instanceof Error) return error.message
	return 'readFailed'
}

function ImportPage() {
	const { data: examTypes } = useSuspenseQuery(examTypesQueryOptions())
	const { t } = useI18n()
	const [text, setText] = useState('')
	const [errorCode, setErrorCode] = useState<string | null>(null)
	const [detection, setDetection] = useState<Detection | null>(null)
	const errorMessage = errorCode && errorText(t, errorCode)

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
				eyebrow={t.importPage.eyebrow}
				title={t.importPage.title}
				description={t.importPage.description}
			/>
			<ImportPanel
				text={text}
				errorMessage={errorMessage}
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
