import { ScanText } from 'lucide-react'
import type { ChangeEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { acceptedFileTypes } from '@/features/import/lib/file-importers'
import { useI18n } from '@/features/i18n/hooks/use-i18n'

type ImportPanelProps = {
	text: string
	errorMessage: string | null
	onTextChange: (text: string) => void
	onFileChange: (file: File) => void
	onRead: () => void
}

const sampleReport = `Hemoglobina 13,4 g/dl 12,0 - 16,0
Leukocyty 11,2 tys/µl 4,0 - 10,0
Płytki krwi 250 tys/µl 150 - 400`

export function ImportPanel({ text, errorMessage, onTextChange, onFileChange, onRead }: ImportPanelProps) {
	const { t } = useI18n()
	const canRead = text.trim().length > 0

	function handleFileInput({ target }: ChangeEvent<HTMLInputElement>) {
		const [file] = target.files ?? []
		if (file) onFileChange(file)
	}

	return (
		<section className="form-grid surface-pad">
			<p className="field sm:col-span-2">
				<Label htmlFor="report">{t.importPage.reportText}</Label>
				<Textarea
					id="report"
					rows={8}
					value={text}
					placeholder={sampleReport}
					onChange={({ target }) => onTextChange(target.value)}
					className="font-mono text-sm"
				/>
			</p>
			<p className="field">
				<Label htmlFor="file">{t.importPage.chooseFile}</Label>
				<Input id="file" type="file" accept={acceptedFileTypes} onChange={handleFileInput} />
				<small className="field-hint">{t.importPage.fileHint}</small>
			</p>
			<footer className="actions items-end justify-end">
				<Button type="button" onClick={onRead} disabled={!canRead}>
					<ScanText /> {t.importPage.read}
				</Button>
			</footer>
			{errorMessage && (
				<p role="alert" className="field-error sm:col-span-2">
					{errorMessage}
				</p>
			)}
		</section>
	)
}
