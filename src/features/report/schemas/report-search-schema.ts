import { z } from 'zod'
import { objectIdSchema } from '@/features/exams/schemas/examination-schema'

/** `/report?ids=[…]&visit=…`: the picked examinations live in the URL, so a report can be bookmarked. */
export const reportSearchSchema = z.object({
	ids: z.array(objectIdSchema).optional().catch(undefined),
	visit: objectIdSchema.optional().catch(undefined),
})

export type ReportSearch = z.infer<typeof reportSearchSchema>
