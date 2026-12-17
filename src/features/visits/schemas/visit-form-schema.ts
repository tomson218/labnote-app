import { z } from 'zod'
import { visitInputSchema } from '@/features/visits/schemas/visit-schema'

/**
 * What the visit form holds (text from the inputs), turned into a `VisitPayload` and validated by
 * `visitInputSchema`, the same schema the server uses.
 */
export const visitFormSchema = z
	.object({
		visitedAt: z.string(),
		doctor: z.string(),
		specialty: z.string(),
		notes: z.string(),
		examinationIds: z.array(z.string()),
	})
	.transform(({ visitedAt, ...rest }): z.input<typeof visitInputSchema> => ({
		...rest,
		visitedAt: new Date(visitedAt),
	}))
	.pipe(visitInputSchema)

export type VisitFormValues = z.input<typeof visitFormSchema>
