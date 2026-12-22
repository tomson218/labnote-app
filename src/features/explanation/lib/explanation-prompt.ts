import type { ResultValue } from '@prisma/client'
import { flagFor } from '@/features/exams/lib/flags'
import { formatRange } from '@/features/exams/lib/range'
import type { ExaminationListItem } from '@/features/exams/types/exam-types'
import type { Language } from '@/features/language/types/language-types'

/** The rules Claude follows. Kept the same for every request. */
export const EXPLANATION_SYSTEM_PROMPT = `You help a patient understand their own laboratory results.
You are not a doctor: do not diagnose, do not prescribe, and never suggest changing or stopping medication.
For each value outside its reference range, say in plain words what the parameter measures and which common, often harmless reasons can move it up or down.
Mention values inside the range only briefly.
Keep the answer under 250 words, in short paragraphs of plain text, without headings, lists, tables or markdown.
End with one sentence advising the patient to discuss the results with their doctor, and to seek urgent care if they feel seriously unwell.`

const languageNames: Record<Language, string> = {
	pl: 'Polish',
	en: 'English',
}

type ExplanationRequest = {
	examination: Pick<ExaminationListItem, 'examType' | 'takenAt' | 'results'>
	language: Language
}

function describeResult(result: ResultValue) {
	const { name, value, unit } = result
	return `- ${name}: ${value} ${unit} (reference ${formatRange(result, 'en')}, ${flagFor(result)})`
}

/** The user message: the results as a list plus the language to answer in. */
export function buildExplanationPrompt({ examination, language }: ExplanationRequest) {
	const { examType, takenAt, results } = examination
	return [
		`Examination: ${examType.name} (${examType.category}), taken on ${takenAt.toISOString().slice(0, 10)}.`,
		'Results:',
		...results.map(describeResult),
		'',
		`Answer in ${languageNames[language]}.`,
	].join('\n')
}
