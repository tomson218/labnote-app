import type { DoctorVisit, Examination } from '@prisma/client'
import type { ExaminationListItem } from '@/features/exams/types/exam-types'
import type { ReportSearch } from '@/features/report/schemas/report-search-schema'
import type { VisitListItem } from '@/features/visits/types/visit-types'

/** The picked examinations, newest first, exactly as the list shows them. */
export function pickExaminations(examinations: ExaminationListItem[], ids: Examination['id'][] = []) {
	return examinations.filter(({ id }) => ids.includes(id))
}

export function findVisit(visits: VisitListItem[], visitId: DoctorVisit['id'] | undefined) {
	return visits.find(({ id }) => id === visitId) ?? null
}

/** Reads the picker form into URL search params. Empty choices are left out of the URL. */
export function readReportForm(form: FormData): ReportSearch {
	const ids = form.getAll('ids').map(String)
	const visit = String(form.get('visit') ?? '')
	return { ids: ids.length > 0 ? ids : undefined, visit: visit.length > 0 ? visit : undefined }
}
