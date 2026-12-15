import { countOutOfRange } from '@/features/exams/lib/flags'
import type { ExaminationListItem } from '@/features/exams/types/exam-types'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { formatDate } from '@/shared/lib/format'
import { Checkbox } from '@/shared/ui/checkbox'
import { Label } from '@/shared/ui/label'

type ExaminationOptionProps = {
	examination: ExaminationListItem
	name: string
	defaultChecked: boolean
}

export function ExaminationOption({ examination, name, defaultChecked }: ExaminationOptionProps) {
	const { text, language } = useTranslation()
	const { id, examType, takenAt, results } = examination
	const outOfRange = countOutOfRange(results)
	const optionId = `${name}-${id}`

	return (
		<li className="picker-option">
			<Checkbox id={optionId} name={name} value={id} defaultChecked={defaultChecked} />
			<Label htmlFor={optionId} className="flex-1 flex-wrap justify-between font-normal">
				<span>{examType.name}</span>
				<span className="text-sm text-muted-foreground">
					<time dateTime={takenAt.toISOString()}>{formatDate(takenAt, language)}</time>
					{outOfRange > 0 && <span className="text-flag-high"> · {text.results.outOfRange(outOfRange)}</span>}
				</span>
			</Label>
		</li>
	)
}
