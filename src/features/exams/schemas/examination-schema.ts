import type { ExamSource, ResultValue } from '@prisma/client'
import { z } from 'zod'
import type { ExaminationInput } from '@/features/exams/types/exam-types'

const examSources = ['MANUAL', 'TEXT', 'IMAGE'] as const satisfies readonly ExamSource[]

export const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, 'invalidId')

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

/** The `userId` is never sent by the browser — the server adds it from the session. */
export const examinationInputSchema = z.object({
	examTypeId: objectIdSchema,
	takenAt: z.date({ error: 'invalidDate' }),
	lab: optionalText(120),
	notes: optionalText(2000),
	source: z.enum(examSources),
	results: z.array(resultValueSchema).min(1, 'resultsRequired'),
}) satisfies z.ZodType<Omit<ExaminationInput, 'userId'>>

export const examinationFilterSchema = z.object({
	examTypeId: objectIdSchema.optional(),
})
