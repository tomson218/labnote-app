import type { ExamTypeWithParameters } from '@/features/exams/types/exam-types'
import { parseLabText } from '@/features/import/lib/text-parser'

/** Picks the catalogue exam type that recognises the most parameters in the text. */
export function detectExamType<T extends ExamTypeWithParameters>(text: string, examTypes: T[]) {
	const candidates = examTypes.map((examType) => ({ examType, results: parseLabText(text, examType.parameters) }))
	const [best] = candidates.toSorted((first, second) => second.results.length - first.results.length)
	if (!best || best.results.length === 0) return null
	return best
}
