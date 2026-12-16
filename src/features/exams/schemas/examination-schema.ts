import type { ExamSource, ResultValue } from '@prisma/client'
import { z } from 'zod'
import type { ExaminationPayload, ExaminationUpdate } from '@/features/exams/types/exam-types'
import { objectIdSchema } from '@/shared/lib/validation'

export const examSources = ['MANUAL', 'TEXT', 'IMAGE'] as const satisfies readonly ExamSource[]

function emptyToNull(value: string | null) {
	if (!value) return null
	return value
}

function optionalText(maxLength: number) {
	return z.string().trim().max(maxLength).nullable().transform(emptyToNull)
}

const resultValueSchema = z.object({
	key: z.string().min(1),
	name: z.string().min(1),
	value: z.number().finite(),
	unit: z.string(),
	refLow: z.number().finite().nullable(),
	refHigh: z.number().finite().nullable(),
}) satisfies z.ZodType<ResultValue>

export const examinationInputSchema = z.object({
	examTypeId: objectIdSchema,
	takenAt: z.date({ error: 'invalidDate' }),
	lab: optionalText(120),
	notes: optionalText(2000),
	source: z.enum(examSources),
	results: z.array(resultValueSchema).min(1, 'resultsRequired'),
}) satisfies z.ZodType<ExaminationPayload>

export const examinationUpdateSchema = z.object({
	id: objectIdSchema,
	examination: examinationInputSchema,
}) satisfies z.ZodType<ExaminationUpdate>

export const examinationFilterSchema = z.object({
	examTypeId: objectIdSchema.optional(),
})
