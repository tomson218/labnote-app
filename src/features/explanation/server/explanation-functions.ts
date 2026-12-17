// Server functions for the AI explanation. Only the signed-in user's own examination is sent to Claude.
import { notFound } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { authMiddleware } from '@/features/auth/server/auth-middleware'
import { getExamination } from '@/features/exams/data/examination-repository'
import { buildExplanationPrompt } from '@/features/explanation/lib/explanation-prompt'
import { explanationRequestSchema } from '@/features/explanation/schemas/explanation-schema'
import { askClaudeToExplain, isExplanationEnabled } from '@/features/explanation/server/ask-claude'

const EXPLANATION_DISABLED = 'explanationDisabled'

export const fetchExplanationAvailability = createServerFn({ method: 'GET' }).handler(() => ({
	isEnabled: isExplanationEnabled(),
}))

export const explainExamination = createServerFn({ method: 'POST' })
	.middleware([authMiddleware])
	.validator(explanationRequestSchema)
	.handler(async ({ data, context }) => {
		if (!isExplanationEnabled()) throw new Error(EXPLANATION_DISABLED)
		const examination = await getExamination(context.userId, data.examinationId)
		if (!examination) throw notFound()
		const explanation = await askClaudeToExplain(buildExplanationPrompt({ examination, language: data.language }))
		return { explanation }
	})
