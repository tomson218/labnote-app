type Coordinate = { x: number; y: number }

function average(numbers: number[]) {
	return numbers.reduce((total, number) => total + number, 0) / numbers.length
}

/**
 * Least-squares straight line `y = slope * x + intercept` through the points.
 * With fewer than two different x values the line is flat.
 */
export function linearFit(points: Coordinate[]) {
	const meanX = average(points.map(({ x }) => x))
	const meanY = average(points.map(({ y }) => y))
	const covariance = points.reduce((total, { x, y }) => total + (x - meanX) * (y - meanY), 0)
	const varianceX = points.reduce((total, { x }) => total + (x - meanX) ** 2, 0)
	const slope = varianceX === 0 ? 0 : covariance / varianceX
	return { slope, intercept: meanY - slope * meanX }
}
