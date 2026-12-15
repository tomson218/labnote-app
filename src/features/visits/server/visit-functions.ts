// Server functions for doctor visits. `authMiddleware` puts the signed-in user's id into `context.userId`.
import type { User } from '@prisma/client'
import { notFound } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { authMiddleware } from '@/features/auth/server/auth-middleware'
import { objectIdSchema } from '@/features/exams/schemas/examination-schema'
import {
	createVisit,
	deleteVisit,
	getVisit,
	listVisits,
	ownExaminationIds,
	updateVisit,
} from '@/features/visits/data/visit-repository'
import { visitInputSchema, visitUpdateSchema } from '@/features/visits/schemas/visit-schema'
import type { VisitPayload } from '@/features/visits/types/visit-types'

/** A visit may only link the user's own examinations. */
async function withOwnExaminations(userId: User['id'], visit: VisitPayload) {
	return { ...visit, examinationIds: await ownExaminationIds(userId, visit.examinationIds) }
}

export const fetchVisits = createServerFn({ method: 'GET' })
	.middleware([authMiddleware])
	.handler(({ context }) => listVisits(context.userId))

export const fetchVisit = createServerFn({ method: 'GET' })
	.middleware([authMiddleware])
	.validator(objectIdSchema)
	.handler(async ({ data, context }) => {
		const visit = await getVisit(context.userId, data)
		if (!visit) throw notFound()
		return visit
	})

export const saveVisit = createServerFn({ method: 'POST' })
	.middleware([authMiddleware])
	.validator(visitInputSchema)
	.handler(async ({ data, context }) => {
		const visit = await withOwnExaminations(context.userId, data)
		return createVisit({ ...visit, userId: context.userId })
	})

export const changeVisit = createServerFn({ method: 'POST' })
	.middleware([authMiddleware])
	.validator(visitUpdateSchema)
	.handler(async ({ data, context }) => {
		const visit = await withOwnExaminations(context.userId, data.visit)
		const updatedCount = await updateVisit(context.userId, data.id, visit)
		if (updatedCount === 0) throw notFound()
		return { id: data.id }
	})

export const removeVisit = createServerFn({ method: 'POST' })
	.middleware([authMiddleware])
	.validator(objectIdSchema)
	.handler(async ({ data, context }) => {
		const deletedCount = await deleteVisit(context.userId, data)
		if (deletedCount === 0) throw notFound()
		return { id: data }
	})
