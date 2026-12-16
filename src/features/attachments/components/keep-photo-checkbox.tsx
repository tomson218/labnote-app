import { Checkbox } from '@/shared/ui/checkbox'
import { Label } from '@/shared/ui/label'
import { useTranslation } from '@/features/language/hooks/use-translation'

type KeepPhotoCheckboxProps = {
	fileName: string
	checked: boolean
	onCheckedChange: (isChecked: boolean) => void
}

/** On the import page: whether the photo the results were read from is saved with the examination. */
export function KeepPhotoCheckbox({ fileName, checked, onCheckedChange }: KeepPhotoCheckboxProps) {
	const { text } = useTranslation()

	/** Radix reports `true`, `false` or `'indeterminate'`; only `true` means checked. */
	function handleKeepPhotoCheckedChange(state: boolean | 'indeterminate') {
		onCheckedChange(state === true)
	}

	return (
		<p className="picker-option surface">
			<Checkbox id="keep-photo" checked={checked} onCheckedChange={handleKeepPhotoCheckedChange} />
			<Label htmlFor="keep-photo" className="flex-1 flex-col items-start gap-1 font-normal">
				<span>
					{text.importPage.keepPhoto} <span className="text-muted-foreground">({fileName})</span>
				</span>
				<small className="field-hint">{text.importPage.keepPhotoHint}</small>
			</Label>
		</p>
	)
}
