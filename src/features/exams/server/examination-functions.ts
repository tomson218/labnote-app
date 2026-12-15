// Server functions: the only way the UI talks to the examinations database.
import { notFound } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import {
	createExamination,
	deleteExamination,
	getExamination,
	listExaminations,
} from '@/features/exams/data/examination-repository'
import {
	examinationFilterSchema,
	examinationInputSchema,
	objectIdSchema,
} from '@/features/exams/schemas/examination-schema'

export const fetchExaminations = createServerFn({ method: 'GET' })
	.validator(examinationFilterSchema)
	.handler(({ data }) => listExaminations(data))

export const fetchExamination = createServerFn({ method: 'GET' })
	.validator(objectIdSchema)
	.handler(async ({ data }) => {
		const examination = await getExamination(data)
		if (!examination) throw notFound()
		return examination
	})

export const saveExamination = createServerFn({ method: 'POST' })
	.validator(examinationInputSchema)
	.handler(({ data }) => createExamination(data))

export const removeExamination = createServerFn({ method: 'POST' })
	.validator(objectIdSchema)
	.handler(({ data }) => deleteExamination(data))
