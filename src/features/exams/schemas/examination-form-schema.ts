import { z } from 'zod'
import { resultsFromDrafts, type ResultDraft } from '@/features/exams/lib/drafts'
import { examinationInputSchema, examSources } from '@/features/exams/schemas/examination-schema'

const draftSchema = z.object({
	key: z.string(),
	name: z.string(),
	unit: z.string(),
	value: z.string(),
	refLow: z.string(),
	refHigh: z.string(),
}) satisfies z.ZodType<ResultDraft>

/**
 * What the examination form holds (typed text), turned into an `ExaminationPayload` and validated by
 * `examinationInputSchema`, the same schema the server uses.
 */
export const examinationFormSchema = z
	.object({
		examTypeId: z.string().min(1, 'chooseExamination'),
		takenAt: z.string(),
		lab: z.string(),
		notes: z.string(),
		source: z.enum(examSources),
		drafts: z.array(draftSchema).refine((drafts) => resultsFromDrafts(drafts).length > 0, 'resultsRequired'),
	})
	.transform(({ takenAt, drafts, ...rest }): z.input<typeof examinationInputSchema> => ({
		...rest,
		takenAt: new Date(takenAt),
		results: resultsFromDrafts(drafts),
	}))
	.pipe(examinationInputSchema)

export type ExaminationFormValues = z.input<typeof examinationFormSchema>
