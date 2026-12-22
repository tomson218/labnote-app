import type { Examination } from '@prisma/client'

type Dated = Pick<Examination, 'id' | 'takenAt'>

/** The examinations of the same type just before and after this one, from a list sorted newest first. */
export function examinationNeighbours<Item extends Dated>(examinations: Item[], id: Examination['id']) {
	const index = examinations.findIndex((examination) => examination.id === id)
	if (index < 0) return { earlier: undefined, later: undefined }
	return { earlier: examinations.at(index + 1), later: index > 0 ? examinations.at(index - 1) : undefined }
}
