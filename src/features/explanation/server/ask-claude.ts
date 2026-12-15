// Server only: the single place that talks to the Claude API.
import Anthropic from '@anthropic-ai/sdk'
import { EXPLANATION_SYSTEM_PROMPT } from '@/features/explanation/lib/explanation-prompt'

const EXPLANATION_MODEL = 'claude-opus-5-5'

const EXPLANATION_REFUSED = 'explanationRefused'
const EXPLANATION_BUSY = 'explanationBusy'
const EXPLANATION_FAILED = 'explanationFailed'

/** The feature is switched on by setting ANTHROPIC_API_KEY on the server. */
export function isExplanationEnabled() {
	return Boolean(process.env.ANTHROPIC_API_KEY)
}

function textOf({ content }: Anthropic.Beta.BetaMessage) {
	return content
		.flatMap((block) => (block.type === 'text' ? [block.text] : []))
		.join('\n\n')
		.trim()
}

async function requestExplanation(prompt: string) {
	const client = new Anthropic()
	return client.beta.messages.create({
		model: EXPLANATION_MODEL,
		max_tokens: 16000,
		output_config: { effort: 'low' },
		// If the model declines, the API retries the same request on a suitable fallback model.
		betas: ['server-side-fallback-2026-07-01'],
		fallbacks: 'default',
		system: EXPLANATION_SYSTEM_PROMPT,
		messages: [{ role: 'user', content: prompt }],
	})
}

/** Returns Claude's plain-text explanation, or throws an error whose message is a translation code. */
export async function askClaudeToExplain(prompt: string) {
	try {
		const response = await requestExplanation(prompt)
		if (response.stop_reason === 'refusal') throw new Error(EXPLANATION_REFUSED)
		return textOf(response)
	} catch (error) {
		if (error instanceof Error && error.message === EXPLANATION_REFUSED) throw error
		if (error instanceof Anthropic.RateLimitError) throw new Error(EXPLANATION_BUSY, { cause: error })
		throw new Error(EXPLANATION_FAILED, { cause: error })
	}
}
