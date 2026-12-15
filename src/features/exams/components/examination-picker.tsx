import type { Examination } from '@prisma/client'
import { ExaminationOption } from '@/features/exams/components/examination-option'
import { toggleId } from '@/features/exams/lib/selection'
import type { ExaminationListItem } from '@/features/exams/types/exam-types'

type ExaminationPickerProps = {
	legend: string
	emptyText: string
	examinations: ExaminationListItem[]
	/** Prefix for the checkbox ids. */
	name: string
	selectedIds: Examination['id'][]
	onSelectedIdsChange: (ids: Examination['id'][]) => void
}

/** Checkboxes for the user's examinations; use it with react-hook-form's `<Controller>`. */
export function ExaminationPicker({
	legend,
	emptyText,
	examinations,
	name,
	selectedIds,
	onSelectedIdsChange,
}: ExaminationPickerProps) {
	const isEmpty = examinations.length === 0

	function handleCheckedChange(id: Examination['id'], isChecked: boolean) {
		onSelectedIdsChange(toggleId(selectedIds, id, isChecked))
	}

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
						checked={selectedIds.includes(examination.id)}
						onCheckedChange={(isChecked) => handleCheckedChange(examination.id, isChecked)}
					/>
				))}
			</ul>
		</fieldset>
	)
}
