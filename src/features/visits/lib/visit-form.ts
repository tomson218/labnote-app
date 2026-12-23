import type { VisitFormValues } from '@/features/visits/schemas/visit-form-schema'
import type { VisitListItem } from '@/features/visits/types/visit-types'
import { toDateTimeInputValue } from '@/features/visits/lib/visit-timeline'

const emptyVisit = { doctor: '', specialty: '', notes: '' }

/** The form's starting values: the visit being edited, or an empty visit now with any preselected examinations. */
export function visitFormDefaults(
	visit?: VisitListItem,
	preselectedExaminationIds: VisitListItem['examinationIds'] = [],
): VisitFormValues {
	if (!visit)
		return { ...emptyVisit, visitedAt: toDateTimeInputValue(new Date()), examinationIds: preselectedExaminationIds }
	return {
		visitedAt: toDateTimeInputValue(visit.visitedAt),
		doctor: visit.doctor,
		specialty: visit.specialty ?? '',
		notes: visit.notes ?? '',
		examinationIds: visit.examinationIds,
	}
}
