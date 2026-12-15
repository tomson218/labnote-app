import type { z } from 'zod'

/** The message of the first validation problem — our schemas use short codes like `resultsRequired`. */
export function firstIssueMessage({ issues }: z.ZodError) {
	const [firstIssue] = issues
	return firstIssue?.message ?? 'invalidForm'
}
