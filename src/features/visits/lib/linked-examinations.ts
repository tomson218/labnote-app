import type { ExaminationListItem } from '@/features/exams/types/exam-types'
import type { VisitListItem } from '@/features/visits/types/visit-types'

/** The examinations a visit links to, in the order they were picked. Deleted ones are skipped. */
export function linkedExaminationsOf(
	{ examinationIds }: Pick<VisitListItem, 'examinationIds'>,
	examinations: ExaminationListItem[],
) {
	const examinationsById = new Map(examinations.map((examination) => [examination.id, examination]))
	return examinationIds.flatMap((id) => {
		const examination = examinationsById.get(id)
		return examination ? [examination] : []
	})
}
