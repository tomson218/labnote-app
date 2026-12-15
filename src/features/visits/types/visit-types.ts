// Built from the Prisma model with Pick/Omit, like the examination types.
import type { DoctorVisit } from '@prisma/client'

export type VisitInput = Omit<DoctorVisit, 'id' | 'createdAt' | 'updatedAt'>

/** What the browser sends — the server adds the owner (`userId`) from the session. */
export type VisitPayload = Omit<VisitInput, 'userId'>

export type VisitListItem = Pick<DoctorVisit, 'id' | 'visitedAt' | 'doctor' | 'specialty' | 'notes' | 'examinationIds'>

export type VisitUpdate = { id: DoctorVisit['id']; visit: VisitPayload }
