import { useNavigate } from '@tanstack/react-router'
import type { FormEvent } from 'react'
import { Button } from '@/shared/ui/button'
import { ExaminationPicker } from '@/features/exams/components/examination-picker'
import type { ExaminationListItem } from '@/features/exams/types/exam-types'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { VisitSelect } from '@/features/report/components/visit-select'
import { readReportForm } from '@/features/report/lib/report-selection'
import type { ReportSearch } from '@/features/report/schemas/report-search-schema'
import type { VisitListItem } from '@/features/visits/types/visit-types'

type ReportPickerProps = {
	examinations: ExaminationListItem[]
	visits: VisitListItem[]
	search: ReportSearch
}

export function ReportPicker({ examinations, visits, search }: ReportPickerProps) {
	const { text } = useTranslation()
	const navigate = useNavigate()

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault()
		await navigate({ to: '/report', search: readReportForm(new FormData(event.currentTarget)) })
	}

	return (
		<form className="no-print flex flex-col gap-6 surface-pad" onSubmit={handleSubmit}>
			<ExaminationPicker
				legend={text.report.pickExaminations}
				emptyText={text.visits.noExaminations}
				examinations={examinations}
				name="ids"
				defaultSelectedIds={search.ids}
			/>
			<VisitSelect visits={visits} defaultVisitId={search.visit} />
			<footer className="actions justify-end">
				<Button type="submit" variant="secondary">
					{text.report.show}
				</Button>
			</footer>
		</form>
	)
}
