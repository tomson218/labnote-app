import type { ExamType } from '@prisma/client'
import type { ChangeEvent } from 'react'
import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from '@/shared/ui/native-select'
import type { ExamTypeSummary } from '@/features/exams/types/exam-types'
import { useCatalogNames } from '@/features/exams/hooks/use-catalog-names'

type ExamTypeSelectProps = {
	id: string
	examTypes: ExamTypeSummary[]
	value: string
	onChange: (examTypeId: ExamType['id']) => void
	placeholder: string
}

function groupByCategory(examTypes: ExamTypeSummary[]) {
	return [...Map.groupBy(examTypes, ({ category }) => category)]
}

export function ExamTypeSelect({ id, examTypes, value, onChange, placeholder }: ExamTypeSelectProps) {
	const { examTypeName, categoryName } = useCatalogNames()
	const groups = groupByCategory(examTypes)

	function handleExamTypeChange({ target }: ChangeEvent<HTMLSelectElement>) {
		onChange(target.value)
	}

	return (
		<NativeSelect id={id} className="min-w-64" value={value} onChange={handleExamTypeChange}>
			<NativeSelectOption value="">{placeholder}</NativeSelectOption>
			{groups.map(([category, items]) => (
				<NativeSelectOptGroup key={category} label={categoryName(category)}>
					{items.map((examType) => (
						<NativeSelectOption key={examType.id} value={examType.id}>
							{examTypeName(examType)}
						</NativeSelectOption>
					))}
				</NativeSelectOptGroup>
			))}
		</NativeSelect>
	)
}
