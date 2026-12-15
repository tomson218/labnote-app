import {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
} from '@/components/ui/native-select'
import type { ExamTypeSummary } from '@/features/exams/types'

type ExamTypeSelectProps = {
  id: string
  examTypes: ExamTypeSummary[]
  value: string
  onChange: (examTypeId: string) => void
  placeholder: string
}

export function ExamTypeSelect({
  id,
  examTypes,
  value,
  onChange,
  placeholder,
}: ExamTypeSelectProps) {
  const groups = [...Map.groupBy(examTypes, (examType) => examType.category)]
  return (
    <NativeSelect
      id={id}
      className="min-w-64"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      <NativeSelectOption value="">{placeholder}</NativeSelectOption>
      {groups.map(([category, items]) => (
        <NativeSelectOptGroup key={category} label={category}>
          {items.map((examType) => (
            <NativeSelectOption key={examType.id} value={examType.id}>
              {examType.name}
            </NativeSelectOption>
          ))}
        </NativeSelectOptGroup>
      ))}
    </NativeSelect>
  )
}
