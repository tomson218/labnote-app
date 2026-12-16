// Runs against the second MongoDB (mongo-test). See tests/setup/integration.ts.
import { describe, expect, it } from 'vitest'
import { listExamTypes } from '@/features/exams/data/exam-type-repository'
import {
	createExamination,
	deleteExamination,
	getExamination,
	listExaminations,
	updateExamination,
} from '@/features/exams/data/examination-repository'
import { examCatalog } from '@/features/exams/lib/catalog'
import { seedCatalog } from '@/features/exams/lib/seed-catalog'
import { db } from '@/shared/lib/db'
import {
	buildExamination,
	buildExaminationPayload,
	createUser,
	seedExamTypes,
} from '@tests/setup/integration-factories'

describe('exam catalogue', () => {
	it('seeds idempotently', async () => {
		await seedCatalog(db)
		await seedCatalog(db)
		expect(await db.examType.count()).toBe(examCatalog.length)
	})

	it('stores composite parameter definitions', async () => {
		await seedCatalog(db)
		const morphology = (await listExamTypes()).find(({ code }) => code === 'MORF')
		expect(morphology?.parameters.find(({ key }) => key === 'HGB')).toMatchObject({
			unit: 'g/dl',
			refLow: 12,
			refHigh: 16,
		})
	})
})

describe('examinations repository', () => {
	it('creates and reads an examination with embedded results', async () => {
		const user = await createUser()
		const { byCode } = await seedExamTypes()
		const { id } = await createExamination(buildExamination(user.id, byCode('GLU').id, { notes: 'na czczo' }))

		const stored = await getExamination(user.id, id)

		expect(stored).toMatchObject({
			lab: 'Diagnostyka',
			notes: 'na czczo',
			examType: { code: 'GLU' },
			results: [{ key: 'GLU', value: 104 }],
		})
	})

	it('lists newest first and filters by exam type', async () => {
		const user = await createUser()
		const { byCode } = await seedExamTypes()
		const glucoseId = byCode('GLU').id
		await createExamination(buildExamination(user.id, glucoseId, { takenAt: new Date('2026-01-01') }))
		await createExamination(buildExamination(user.id, glucoseId, { takenAt: new Date('2026-06-01') }))
		await createExamination(buildExamination(user.id, byCode('MORF').id))

		const all = await listExaminations(user.id)
		expect(all.map(({ takenAt }) => takenAt.toISOString().slice(0, 7))).toEqual(['2026-10', '2026-06', '2026-01'])

		const onlyGlucose = await listExaminations(user.id, { examTypeId: glucoseId })
		expect(onlyGlucose).toHaveLength(2)
		expect(onlyGlucose.every(({ examType }) => examType.code === 'GLU')).toBe(true)
	})

	it('updates an examination, replacing its values', async () => {
		const user = await createUser()
		const { byCode } = await seedExamTypes()
		const { id } = await createExamination(buildExamination(user.id, byCode('GLU').id))
		const payload = buildExaminationPayload(byCode('GLU').id, {
			lab: 'Alab',
			results: [{ key: 'GLU', name: 'Glukoza', unit: 'mg/dl', value: 91, refLow: 70, refHigh: 99 }],
		})

		expect(await updateExamination(user.id, id, payload)).toBe(1)
		expect(await getExamination(user.id, id)).toMatchObject({ lab: 'Alab', results: [{ key: 'GLU', value: 91 }] })
	})

	it('deletes an examination', async () => {
		const user = await createUser()
		const { byCode } = await seedExamTypes()
		const { id } = await createExamination(buildExamination(user.id, byCode('GLU').id))

		expect(await deleteExamination(user.id, id)).toBe(1)
		expect(await getExamination(user.id, id)).toBeNull()
	})

	it("never shows or deletes another user's examinations", async () => {
		const anna = await createUser('Anna')
		const bartek = await createUser('Bartek')
		const { byCode } = await seedExamTypes()
		const { id } = await createExamination(buildExamination(anna.id, byCode('GLU').id))

		expect(await listExaminations(bartek.id)).toEqual([])
		expect(await getExamination(bartek.id, id)).toBeNull()
		expect(await deleteExamination(bartek.id, id)).toBe(0)
		const payload = buildExaminationPayload(byCode('GLU').id, { lab: 'Hijacked' })
		expect(await updateExamination(bartek.id, id, payload)).toBe(0)
		expect(await getExamination(anna.id, id)).toMatchObject({ lab: 'Diagnostyka' })
		expect(await getExamination(anna.id, id)).not.toBeNull()
	})
})
