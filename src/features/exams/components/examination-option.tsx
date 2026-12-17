import type { Examination } from '@prisma/client'
import { countOutOfRange } from '@/features/exams/lib/flags'
import type { ExaminationListItem } from '@/features/exams/types/exam-types'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { formatDate } from '@/shared/lib/format'
import { Checkbox } from '@/shared/ui/checkbox'
import { Label } from '@/shared/ui/label'
import { useCatalogNames } from '@/features/exams/hooks/use-catalog-names'

type ExaminationOptionProps = {
	examination: ExaminationListItem
	name: string
	checked: boolean
	onCheckedChange: (id: Examination['id'], isChecked: boolean) => void
}

export function ExaminationOption({ examination, name, checked, onCheckedChange }: ExaminationOptionProps) {
	const { text, language } = useTranslation()
	const { examTypeName } = useCatalogNames()
	const { id, examType, takenAt, results } = examination
	const outOfRange = countOutOfRange(results)
	const optionId = `${name}-${id}`

	/** Radix reports `true`, `false` or `'indeterminate'`; only `true` means checked. */
	function handleExaminationCheckedChange(state: boolean | 'indeterminate') {
		onCheckedChange(id, state === true)
	}

	return (
		<li className="picker-option">
			<Checkbox id={optionId} value={id} checked={checked} onCheckedChange={handleExaminationCheckedChange} />
			<Label htmlFor={optionId} className="flex-1 flex-wrap justify-between font-normal">
				<span>{examTypeName(examType)}</span>
				<span className="text-sm text-muted-foreground">
					<time dateTime={takenAt.toISOString()}>{formatDate(takenAt, language)}</time>
					{outOfRange > 0 && <span className="text-flag-high"> · {text.results.outOfRange(outOfRange)}</span>}
				</span>
			</Label>
		</li>
	)
}
