import { describe, expect, it } from 'vitest'
import { examinationNeighbours } from '@/features/exams/lib/neighbours'

const newestFirst = [
	{ id: 'c', takenAt: new Date('2026-12-01') },
	{ id: 'b', takenAt: new Date('2026-10-01') },
	{ id: 'a', takenAt: new Date('2026-08-01') },
]

describe('examinationNeighbours', () => {
	it('finds the earlier and later examination of the same type', () => {
		expect(examinationNeighbours(newestFirst, 'b')).toEqual({ earlier: newestFirst[2], later: newestFirst[0] })
	})

	it('has no later one for the newest and no earlier one for the oldest', () => {
		expect(examinationNeighbours(newestFirst, 'c').later).toBeUndefined()
		expect(examinationNeighbours(newestFirst, 'a').earlier).toBeUndefined()
	})

	it('finds nothing for an id that is not in the list', () => {
		expect(examinationNeighbours(newestFirst, 'x')).toEqual({ earlier: undefined, later: undefined })
	})
})
