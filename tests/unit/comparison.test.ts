import { describe, expect, it } from 'vitest'
import { examinationWith } from '@tests/setup/fixtures'
import { buildComparisons } from '@/features/report/lib/comparison'

describe('buildComparisons', () => {
	it('lines up values by date and leaves gaps where a parameter was not measured', () => {
		const first = examinationWith(100, { id: '1'.repeat(24), takenAt: new Date('2025-01-01') })
		const second = examinationWith(0, { id: '2'.repeat(24), takenAt: new Date('2025-06-01'), results: [] })
		const third = examinationWith(80, { id: '3'.repeat(24), takenAt: new Date('2026-01-01') })

		const [comparison] = buildComparisons([third, first, second])

		expect(comparison?.dates).toEqual([first.takenAt, second.takenAt, third.takenAt])
		const [row] = comparison?.rows ?? []
		expect(row?.values.map((result) => result?.value ?? null)).toEqual([100, null, 80])
		expect(row?.change).toBe(-20)
		expect(row?.changePercent).toBe(-20)
	})

	it('gives no percentage from a first value of 0 and no change from one value', () => {
		const zero = examinationWith(0, { id: '1'.repeat(24), takenAt: new Date('2025-01-01') })
		const later = examinationWith(5, { id: '2'.repeat(24), takenAt: new Date('2025-06-01') })
		const [comparison] = buildComparisons([zero, later])
		expect(comparison?.rows[0]).toMatchObject({ change: 5, changePercent: null })

		const onlyOnce = examinationWith(0, { id: '3'.repeat(24), results: [] })
		const [sparse] = buildComparisons([onlyOnce, later])
		expect(sparse?.rows[0]).toMatchObject({ change: null, changePercent: null })
	})

	it('skips kinds of examinations picked only once', () => {
		expect(buildComparisons([examinationWith(90)])).toEqual([])
	})
})
