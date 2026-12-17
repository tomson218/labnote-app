import type { ExamTypeWithParameters } from '@/features/exams/types/exam-types'
import { parseLabText } from '@/features/import/lib/text-parser'

type Candidate = { examType: ExamTypeWithParameters; results: unknown[] }

/** More recognised parameters first; on a tie the smaller panel, e.g. a basic blood count over a 5-diff one. */
function byBestFit(first: Candidate, second: Candidate) {
	const byRecognised = second.results.length - first.results.length
	if (byRecognised !== 0) return byRecognised
	return first.examType.parameters.length - second.examType.parameters.length
}

/** Picks the catalogue exam type that recognises the most parameters in the text. */
export function detectExamType<T extends ExamTypeWithParameters>(text: string, examTypes: T[]) {
	const candidates = examTypes.map((examType) => ({ examType, results: parseLabText(text, examType.parameters) }))
	const [best] = candidates.toSorted(byBestFit)
	if (!best || best.results.length === 0) return null
	return best
}
