// Database access for doctor visits. Server only. Every query is limited to one user's data.
import type { DoctorVisit, Examination, User } from '@prisma/client'
import { db } from '@/shared/lib/db'
import type { VisitInput, VisitPayload } from '@/features/visits/types/visit-types'

const visitListFields = {
	id: true,
	visitedAt: true,
	doctor: true,
	specialty: true,
	notes: true,
	examinationIds: true,
} as const

export function listVisits(userId: User['id']) {
	return db.doctorVisit.findMany({ where: { userId }, select: visitListFields, orderBy: { visitedAt: 'desc' } })
}

export function getVisit(userId: User['id'], id: DoctorVisit['id']) {
	return db.doctorVisit.findFirst({ where: { id, userId }, select: visitListFields })
}

/** Keeps only the examination ids that really belong to the user. */
export async function ownExaminationIds(userId: User['id'], ids: Examination['id'][]) {
	const owned = await db.examination.findMany({ where: { userId, id: { in: ids } }, select: { id: true } })
	return owned.map(({ id }) => id)
}

export function createVisit(input: VisitInput) {
	return db.doctorVisit.create({ data: input, select: { id: true } })
}

/** Returns how many visits were updated (0 when the id belongs to someone else). */
export async function updateVisit(userId: User['id'], id: DoctorVisit['id'], visit: VisitPayload) {
	const { count } = await db.doctorVisit.updateMany({ where: { id, userId }, data: visit })
	return count
}

/** Returns how many visits were deleted (0 when the id belongs to someone else). */
export async function deleteVisit(userId: User['id'], id: DoctorVisit['id']) {
	const { count } = await db.doctorVisit.deleteMany({ where: { id, userId } })
	return count
}
