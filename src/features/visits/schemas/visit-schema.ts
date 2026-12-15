import { z } from 'zod'
import { objectIdSchema } from '@/features/exams/schemas/examination-schema'
import type { VisitPayload, VisitUpdate } from '@/features/visits/types/visit-types'

function emptyToNull(value: string | null) {
	if (!value) return null
	return value
}

export const visitInputSchema = z.object({
	visitedAt: z.date({ error: 'invalidDate' }),
	doctor: z.string().trim().min(1, 'doctorRequired').max(120),
	specialty: z.string().trim().max(120).nullable().transform(emptyToNull),
	notes: z.string().trim().max(5000).nullable().transform(emptyToNull),
	examinationIds: z.array(objectIdSchema).max(100),
}) satisfies z.ZodType<VisitPayload>

export const visitUpdateSchema = z.object({
	id: objectIdSchema,
	visit: visitInputSchema,
}) satisfies z.ZodType<VisitUpdate>
