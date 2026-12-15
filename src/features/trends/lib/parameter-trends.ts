import type { ParameterDef, ResultValue } from '@prisma/client'
import { flagFor } from '@/features/exams/lib/flags'
import { projectNextPoint } from '@/features/trends/lib/projection'
import type { ParameterTrend, TrendPoint, TrendSource } from '@/features/trends/types/trend-types'

type MeasuredResult = Pick<TrendSource, 'takenAt'> & { result: ResultValue }

function byOldestFirst(first: Pick<TrendSource, 'takenAt'>, second: Pick<TrendSource, 'takenAt'>) {
	return first.takenAt.getTime() - second.takenAt.getTime()
}

/** Every result of one parameter, oldest first. */
function measuredResults(key: ResultValue['key'], examinations: TrendSource[]): MeasuredResult[] {
	return examinations
		.flatMap(({ takenAt, results }) =>
			results.filter((result) => result.key === key).map((result) => ({ takenAt, result })),
		)
		.toSorted(byOldestFirst)
}

function toPoint({ takenAt, result }: MeasuredResult): TrendPoint {
	return { takenAt, value: result.value, flag: flagFor(result) }
}

/** The newest report's reference range wins, because labs and methods change over time. */
function latestRange(measured: MeasuredResult[], parameter: ParameterDef) {
	const latest = measured.at(-1)?.result
	return { refLow: latest?.refLow ?? parameter.refLow, refHigh: latest?.refHigh ?? parameter.refHigh }
}

function trendFor(parameter: ParameterDef, examinations: TrendSource[]): ParameterTrend {
	const { key, name, unit } = parameter
	const measured = measuredResults(key, examinations)
	const range = latestRange(measured, parameter)
	const points = measured.map(toPoint)
	return { key, name, unit, ...range, points, projection: projectNextPoint({ points, ...range }) }
}

/** One trend per parameter that has at least one value, in catalogue order. */
export function buildParameterTrends(parameters: ParameterDef[], examinations: TrendSource[]) {
	return parameters.map((parameter) => trendFor(parameter, examinations)).filter(({ points }) => points.length > 0)
}
