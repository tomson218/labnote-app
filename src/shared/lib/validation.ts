import { z } from 'zod'

/** A MongoDB ObjectId as text (24 hex characters). Every feature validates ids with it. */
export const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, 'invalidId')
