import { useNavigate } from '@tanstack/react-router'
import { Controller, useForm } from 'react-hook-form'
import { Button } from '@/shared/ui/button'
import { ExaminationPicker } from '@/features/exams/components/examination-picker'
import type { ExaminationListItem } from '@/features/exams/types/exam-types'
import { useTranslation } from '@/features/language/hooks/use-translation'
import type { ExamType } from '@prisma/client'
import { CompareOverTime } from '@/features/report/components/compare-over-time'
import { VisitSelect } from '@/features/report/components/visit-select'
import { comparableExamTypes, idsOfExamType } from '@/features/report/lib/comparison'
import { reportFormDefaults, toReportSearch, type ReportFormValues } from '@/features/report/lib/report-selection'
import type { ReportSearch } from '@/features/report/schemas/report-search-schema'
import type { VisitListItem } from '@/features/visits/types/visit-types'
import { InteractiveFieldset } from '@/shared/components/interactive-fieldset'

type ReportPickerProps = {
	examinations: ExaminationListItem[]
	visits: VisitListItem[]
	search: ReportSearch
}

export function ReportPicker({ examinations, visits, search }: ReportPickerProps) {
	const { text } = useTranslation()
	const navigate = useNavigate()
	const { register, control, handleSubmit, setValue } = useForm({ defaultValues: reportFormDefaults(search) })
	const examTypesToCompare = comparableExamTypes(examinations)
	const canCompare = examTypesToCompare.length > 0

	function handleCompareExamTypePick(examTypeId: ExamType['id']) {
		setValue('ids', idsOfExamType(examinations, examTypeId), { shouldDirty: true })
	}

	async function handleReportSubmit(values: ReportFormValues) {
		await navigate({ to: '/report', search: toReportSearch(values) })
	}

	return (
		<form className="no-print flex flex-col gap-6 surface-pad" onSubmit={handleSubmit(handleReportSubmit)}>
			<InteractiveFieldset>
				{canCompare && <CompareOverTime examTypes={examTypesToCompare} onPick={handleCompareExamTypePick} />}
				<Controller
					control={control}
					name="ids"
					render={({ field }) => (
						<ExaminationPicker
							legend={text.report.pickExaminations}
							emptyText={text.visits.noExaminations}
							examinations={examinations}
							name="ids"
							selectedIds={field.value}
							onSelectedIdsChange={field.onChange}
						/>
					)}
				/>
				<VisitSelect visits={visits} registration={register('visit')} />
				<footer className="actions justify-end">
					<Button type="submit" variant="secondary">
						{text.report.show}
					</Button>
				</footer>
			</InteractiveFieldset>
		</form>
	)
}
