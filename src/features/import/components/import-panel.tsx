import { ScanText } from 'lucide-react'
import type { ChangeEvent } from 'react'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { Textarea } from '@/shared/ui/textarea'
import { acceptedFileTypes } from '@/features/import/lib/file-importers'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { InteractiveFieldset } from '@/shared/components/interactive-fieldset'

type ImportPanelProps = {
	reportText: string
	/** Share of the photo already read (0–1) while a photo is being read, otherwise null. */
	readingProgress: number | null
	errorMessage: string | null
	onReportTextChange: (reportText: string) => void
	onFileChange: (file: File) => void
	onRead: () => void
}

const sampleReport = `Hemoglobina 13,4 g/dl 12,0 - 16,0
Leukocyty 11,2 tys/µl 4,0 - 10,0
Płytki krwi 250 tys/µl 150 - 400`

export function ImportPanel({
	reportText,
	readingProgress,
	errorMessage,
	onReportTextChange,
	onFileChange,
	onRead,
}: ImportPanelProps) {
	const { text } = useTranslation()
	const isReading = readingProgress !== null
	const canRead = reportText.trim().length > 0 && !isReading
	const percent = Math.round((readingProgress ?? 0) * 100)

	function handleReportTextChange({ target }: ChangeEvent<HTMLTextAreaElement>) {
		onReportTextChange(target.value)
	}

	function handleFileChange({ target }: ChangeEvent<HTMLInputElement>) {
		const [file] = target.files ?? []
		if (file) onFileChange(file)
	}

	return (
		<section className="form-grid surface-pad">
			<InteractiveFieldset>
				<p className="field sm:col-span-2">
					<Label htmlFor="report">{text.importPage.reportText}</Label>
					<Textarea
						id="report"
						rows={8}
						value={reportText}
						placeholder={sampleReport}
						onChange={handleReportTextChange}
						className="font-mono text-sm"
					/>
				</p>
				<p className="field">
					<Label htmlFor="file">{text.importPage.chooseFile}</Label>
					<Input
						id="file"
						type="file"
						accept={acceptedFileTypes}
						onChange={handleFileChange}
						disabled={isReading}
					/>
					<small className="field-hint">{text.importPage.fileHint}</small>
				</p>
				<footer className="actions items-end justify-end">
					<Button type="button" onClick={onRead} disabled={!canRead}>
						<ScanText /> {text.importPage.read}
					</Button>
				</footer>
				{isReading && (
					<p role="status" className="field sm:col-span-2">
						<Label htmlFor="reading-progress">{text.importPage.readingImage(percent)}</Label>
						<progress id="reading-progress" className="reading-progress" value={percent} max={100} />
					</p>
				)}
				{errorMessage && (
					<p role="alert" className="field-error sm:col-span-2">
						{errorMessage}
					</p>
				)}
			</InteractiveFieldset>
		</section>
	)
}
