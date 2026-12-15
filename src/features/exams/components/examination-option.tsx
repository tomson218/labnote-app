import { countOutOfRange } from '@/features/exams/lib/flags'
import type { ExaminationListItem } from '@/features/exams/types/exam-types'
import { useI18n } from '@/features/i18n/hooks/use-i18n'
import { formatDate } from '@/shared/lib/format'

type ExaminationOptionProps = {
	examination: ExaminationListItem
	name: string
	defaultChecked: boolean
}

export function ExaminationOption({ examination, name, defaultChecked }: ExaminationOptionProps) {
	const { t, locale } = useI18n()
	const { id, examType, takenAt, results } = examination
	const outOfRange = countOutOfRange(results)
	const optionId = `${name}-${id}`

	return (
		<li className="picker-option">
			<input
				type="checkbox"
				className="checkbox"
				id={optionId}
				name={name}
				value={id}
				defaultChecked={defaultChecked}
			/>
			<label htmlFor={optionId} className="flex flex-1 flex-wrap items-baseline justify-between gap-2">
				<span>{examType.name}</span>
				<span className="text-sm text-muted-foreground">
					<time dateTime={takenAt.toISOString()}>{formatDate(takenAt, locale)}</time>
					{outOfRange > 0 && <span className="text-flag-high"> · {t.results.outOfRange(outOfRange)}</span>}
				</span>
			</label>
		</li>
	)
}
