import { z } from 'zod'
import { objectIdSchema } from '@/features/exams/schemas/examination-schema'
import { LANGUAGES } from '@/features/language/lib/languages'

export const explanationRequestSchema = z.object({
	examinationId: objectIdSchema,
	language: z.enum(LANGUAGES),
})

export type ExplanationRequestValues = z.infer<typeof explanationRequestSchema>
