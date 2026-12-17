import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { buildExplanationPrompt, EXPLANATION_SYSTEM_PROMPT } from '@/features/explanation/lib/explanation-prompt'
import { askClaudeToExplain, isExplanationEnabled } from '@/features/explanation/server/ask-claude'

// The real SDK is replaced, so tests never call the paid API.
const { create, RateLimitError } = vi.hoisted(() => ({
	create: vi.fn(),
	RateLimitError: class RateLimitError extends Error {},
}))

vi.mock('@anthropic-ai/sdk', () => ({
	default: class Anthropic {
		static RateLimitError = RateLimitError
		beta = { messages: { create } }
	},
}))

const examination = {
	examType: { id: 'a'.repeat(24), code: 'GLU', name: 'Glukoza na czczo', category: 'Biochemia' },
	takenAt: new Date('2026-03-01T08:00:00Z'),
	results: [{ key: 'GLU', name: 'Glukoza', value: 104, unit: 'mg/dl', refLow: 70, refHigh: 99 }],
}

describe('buildExplanationPrompt', () => {
	it('lists every value with its range and flag, and asks for the chosen language', () => {
		const prompt = buildExplanationPrompt({ examination, language: 'pl' })
		expect(prompt).toContain('Glukoza na czczo (Biochemia), taken on 2026-03-01')
		expect(prompt).toContain('- Glukoza: 104 mg/dl (reference 70 – 99, high)')
		expect(prompt).toContain('Answer in Polish.')
	})

	it('tells Claude it is not a doctor', () => {
		expect(EXPLANATION_SYSTEM_PROMPT).toContain('You are not a doctor')
	})
})

describe('askClaudeToExplain', () => {
	beforeEach(() => {
		create.mockReset()
	})

	it('returns the text blocks of the answer', async () => {
		create.mockResolvedValue({
			stop_reason: 'end_turn',
			content: [
				{ type: 'thinking', thinking: '' },
				{ type: 'text', text: 'Glucose is a little high.' },
			],
		})
		await expect(askClaudeToExplain('prompt')).resolves.toBe('Glucose is a little high.')
		expect(create).toHaveBeenCalledWith(expect.objectContaining({ model: 'claude-opus-5-5', fallbacks: 'default' }))
	})

	it('reports a refusal with its own code', async () => {
		create.mockResolvedValue({ stop_reason: 'refusal', content: [] })
		await expect(askClaudeToExplain('prompt')).rejects.toThrow('explanationRefused')
	})

	it('maps rate limits and other failures to friendly codes', async () => {
		create.mockRejectedValueOnce(new RateLimitError('429'))
		await expect(askClaudeToExplain('prompt')).rejects.toThrow('explanationBusy')
		create.mockRejectedValueOnce(new Error('network down'))
		await expect(askClaudeToExplain('prompt')).rejects.toThrow('explanationFailed')
	})
})

describe('isExplanationEnabled', () => {
	afterEach(() => {
		vi.unstubAllEnvs()
	})

	it('is on only when the server has an API key', () => {
		vi.stubEnv('ANTHROPIC_API_KEY', '')
		expect(isExplanationEnabled()).toBe(false)
		vi.stubEnv('ANTHROPIC_API_KEY', 'test-key')
		expect(isExplanationEnabled()).toBe(true)
	})
})
