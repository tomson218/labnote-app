// Server functions: the only way the UI talks to the examinations database.
// `authMiddleware` rejects anonymous calls and puts the signed-in user's id into `context.userId`.
import { notFound } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { authMiddleware } from '@/features/auth/server/auth-middleware'
import {
	createExamination,
	deleteExamination,
	getExamination,
	listExaminations,
	updateExamination,
} from '@/features/exams/data/examination-repository'
import {
	examinationFilterSchema,
	examinationInputSchema,
	examinationUpdateSchema,
} from '@/features/exams/schemas/examination-schema'
import { objectIdSchema } from '@/shared/lib/validation'

export const fetchExaminations = createServerFn({ method: 'GET' })
	.middleware([authMiddleware])
	.validator(examinationFilterSchema)
	.handler(({ data, context }) => listExaminations(context.userId, data))

export const fetchExamination = createServerFn({ method: 'GET' })
	.middleware([authMiddleware])
	.validator(objectIdSchema)
	.handler(async ({ data, context }) => {
		const examination = await getExamination(context.userId, data)
		if (!examination) throw notFound()
		return examination
	})

export const addExamination = createServerFn({ method: 'POST' })
	.middleware([authMiddleware])
	.validator(examinationInputSchema)
	.handler(({ data, context }) => createExamination({ ...data, userId: context.userId }))

export const editExamination = createServerFn({ method: 'POST' })
	.middleware([authMiddleware])
	.validator(examinationUpdateSchema)
	.handler(async ({ data, context }) => {
		const updatedCount = await updateExamination(context.userId, data.id, data.examination)
		if (updatedCount === 0) throw notFound()
		return { id: data.id }
	})

export const removeExamination = createServerFn({ method: 'POST' })
	.middleware([authMiddleware])
	.validator(objectIdSchema)
	.handler(async ({ data, context }) => {
		const deletedCount = await deleteExamination(context.userId, data)
		if (deletedCount === 0) throw notFound()
		return { id: data }
	})
