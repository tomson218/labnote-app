import type { ExamSource, ResultValue } from '@prisma/client'
import { z } from 'zod'
import type { ExaminationInput } from './types'

const examSources = ['MANUAL', 'TEXT', 'IMAGE'] as const satisfies readonly ExamSource[]

export const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id')

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullable()
    .transform((value) => (value === '' ? null : value))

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
  takenAt: z.date(),
  lab: optionalText(120),
  notes: optionalText(2000),
  source: z.enum(examSources),
  results: z.array(resultValueSchema).min(1, 'Enter at least one result'),
}) satisfies z.ZodType<ExaminationInput>

export const examinationFilterSchema = z.object({
  examTypeId: objectIdSchema.optional(),
})
