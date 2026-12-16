import type { ExamType } from '@prisma/client'
import { History } from 'lucide-react'
import { useState, type ChangeEvent } from 'react'
import { Button } from '@/shared/ui/button'
import { Label } from '@/shared/ui/label'
import { NativeSelect, NativeSelectOption } from '@/shared/ui/native-select'
import { useCatalogNames } from '@/features/exams/hooks/use-catalog-names'
import type { ExamTypeSummary } from '@/features/exams/types/exam-types'
import { useTranslation } from '@/features/language/hooks/use-translation'

type CompareOverTimeProps = {
	/** Kinds of examinations with at least two results. */
	examTypes: ExamTypeSummary[]
	onPick: (examTypeId: ExamType['id']) => void
}

/** Picks every result of one kind of examination, so the report compares them side by side. */
export function CompareOverTime({ examTypes, onPick }: CompareOverTimeProps) {
	const { text } = useTranslation()
	const { examTypeName } = useCatalogNames()
	const [examTypeId, setExamTypeId] = useState('')

	function handleExamTypeChange({ target }: ChangeEvent<HTMLSelectElement>) {
		setExamTypeId(target.value)
	}

	function handleCompareClick() {
		onPick(examTypeId)
	}

	return (
		<fieldset className="field">
			<legend className="contents">
				<Label htmlFor="compare">{text.report.compareOverTime}</Label>
			</legend>
			<span className="flex flex-wrap gap-2">
				<NativeSelect id="compare" value={examTypeId} onChange={handleExamTypeChange}>
					<NativeSelectOption value="">{text.report.compareChoose}</NativeSelectOption>
					{examTypes.map((examType) => (
						<NativeSelectOption key={examType.id} value={examType.id}>
							{examTypeName(examType)}
						</NativeSelectOption>
					))}
				</NativeSelect>
				<Button type="button" variant="outline" disabled={!examTypeId} onClick={handleCompareClick}>
					<History /> {text.report.comparePick}
				</Button>
			</span>
			<small className="field-hint">{text.report.compareHint}</small>
		</fieldset>
	)
}
