import type { ExamType, Examination, ResultValue } from '@prisma/client'
import type { ExaminationListItem, ExamTypeSummary } from '@/features/exams/types/exam-types'

/** One parameter across the compared examinations: a value per date (null when it was not measured). */
export type ComparisonRow = Pick<ResultValue, 'key' | 'name' | 'unit'> & {
	values: (ResultValue | null)[]
	/** Last measured value minus the first one; null with fewer than two values. */
	change: number | null
	/** `change` in % of the first value; null when the first value is 0. */
	changePercent: number | null
}

export type Comparison = {
	examType: ExamTypeSummary
	dates: Examination['takenAt'][]
	rows: ComparisonRow[]
}

function oldestFirst(first: ExaminationListItem, second: ExaminationListItem) {
	return first.takenAt.getTime() - second.takenAt.getTime()
}

function changeBetween(values: (ResultValue | null)[]) {
	const measured = values.filter((value) => value !== null)
	const first = measured.at(0)
	const last = measured.at(-1)
	if (!first || !last || measured.length < 2) return { change: null, changePercent: null }
	const change = last.value - first.value
	const changePercent = first.value === 0 ? null : (change / Math.abs(first.value)) * 100
	return { change, changePercent }
}

function compareOneType(examinations: ExaminationListItem[]): Comparison | null {
	const [newest] = examinations
	if (!newest || examinations.length < 2) return null
	const sorted = examinations.toSorted(oldestFirst)
	const parameters = new Map(sorted.flatMap(({ results }) => results.map((result) => [result.key, result])))
	const rows = [...parameters.values()].map(({ key, name, unit }) => {
		const values = sorted.map(({ results }) => results.find((result) => result.key === key) ?? null)
		return { key, name, unit, values, ...changeBetween(values) }
	})
	return { examType: newest.examType, dates: sorted.map(({ takenAt }) => takenAt), rows }
}

/** A side-by-side table for every kind of examination picked at least twice, oldest date on the left. */
export function buildComparisons(examinations: ExaminationListItem[]) {
	const byType = Map.groupBy(examinations, ({ examType }) => examType.id)
	return [...byType.values()].map(compareOneType).filter((comparison) => comparison !== null)
}

/** Kinds of examinations with at least two results, the ones worth comparing over time. */
export function comparableExamTypes(examinations: ExaminationListItem[]) {
	const byType = Map.groupBy(examinations, ({ examType }) => examType.id)
	return [...byType.values()].flatMap(([first, second]) => (first && second ? [first.examType] : []))
}

/** Every examination of one kind, to pick them all at once. */
export function idsOfExamType(examinations: ExaminationListItem[], examTypeId: ExamType['id']) {
	return examinations.filter(({ examType }) => examType.id === examTypeId).map(({ id }) => id)
}
