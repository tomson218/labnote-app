import type { Examination } from '@prisma/client'
import { ExaminationOption } from '@/features/exams/components/examination-option'
import type { ExaminationListItem } from '@/features/exams/types/exam-types'

type ExaminationPickerProps = {
	legend: string
	emptyText: string
	examinations: ExaminationListItem[]
	/** Form field name; every checked box sends one examination id. */
	name: string
	defaultSelectedIds?: Examination['id'][]
}

/** Checkboxes for the user's examinations, read with `FormData.getAll(name)`. */
export function ExaminationPicker({
	legend,
	emptyText,
	examinations,
	name,
	defaultSelectedIds = [],
}: ExaminationPickerProps) {
	const isEmpty = examinations.length === 0
	return (
		<fieldset className="flex flex-col gap-3">
			<legend className="section-title mb-2">{legend}</legend>
			{isEmpty && <p className="field-hint">{emptyText}</p>}
			<ul className="picker-list">
				{examinations.map((examination) => (
					<ExaminationOption
						key={examination.id}
						examination={examination}
						name={name}
						defaultChecked={defaultSelectedIds.includes(examination.id)}
					/>
				))}
			</ul>
		</fieldset>
	)
}
